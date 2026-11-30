ALTER TABLE "candidate_profiles" ADD COLUMN "primaryGoal" TEXT, ADD COLUMN "ageRange" TEXT;

CREATE TABLE "wellbeing_check_ins" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "sleepHours" DOUBLE PRECISION,
  "energy" TEXT,
  "focusMinutes" INTEGER NOT NULL DEFAULT 0,
  "note" TEXT,
  "checkInDate" DATE NOT NULL DEFAULT CURRENT_DATE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wellbeing_check_ins_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "assistant_messages" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "assistant_messages_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "wellbeing_check_ins_userId_createdAt_idx" ON "wellbeing_check_ins"("userId", "createdAt");
CREATE INDEX "assistant_messages_userId_createdAt_idx" ON "assistant_messages"("userId", "createdAt");
ALTER TABLE "wellbeing_check_ins" ADD CONSTRAINT "wellbeing_check_ins_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assistant_messages" ADD CONSTRAINT "assistant_messages_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
