ALTER TABLE "Professional" ADD COLUMN "onlyOpenDays" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "OpenDay" (
    "professionalId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    CONSTRAINT "OpenDay_pkey" PRIMARY KEY ("professionalId", "day")
);

ALTER TABLE "OpenDay" ADD CONSTRAINT "OpenDay_professionalId_fkey"
    FOREIGN KEY ("professionalId") REFERENCES "Professional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OpenDay" ENABLE ROW LEVEL SECURITY;
