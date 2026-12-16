-- CreateTable
CREATE TABLE "LookupAttempt" (
    "id" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LookupAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LookupAttempt_ip_createdAt_idx" ON "LookupAttempt"("ip", "createdAt");

-- Keeps the table out of Supabase's public API; the app connects as the owner and is unaffected.
ALTER TABLE "LookupAttempt" ENABLE ROW LEVEL SECURITY;
