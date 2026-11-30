import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../apps/api/src/generated/prisma/client.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const days = (name, fallback) => Number.parseInt(process.env[name] ?? String(fallback), 10);
const cutoff = (value) => new Date(Date.now() - value * 86400000);
try {
  const [audit, tokens, sessions, jobs] = await Promise.all([
    prisma.auditEvent.deleteMany({ where: { occurredAt: { lt: cutoff(days("RETENTION_AUDIT_DAYS", 730)) } } }),
    prisma.emailActionToken.deleteMany({ where: { createdAt: { lt: cutoff(days("RETENTION_TOKEN_DAYS", 2)) } } }),
    prisma.session.deleteMany({ where: { OR: [{ expiresAt: { lt: cutoff(days("RETENTION_SESSION_DAYS", 30)) } }, { revokedAt: { lt: cutoff(days("RETENTION_SESSION_DAYS", 30)) } }] } }),
    prisma.accountDeletionJob.deleteMany({ where: { status: "completed", completedAt: { lt: cutoff(30) } } })
  ]);
  console.log(JSON.stringify({ audit: audit.count, tokens: tokens.count, sessions: sessions.count, jobs: jobs.count }));
} finally { await prisma.$disconnect(); }
