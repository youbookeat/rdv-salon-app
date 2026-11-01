import "dotenv/config";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

const WEEKDAYS_OPEN = [1, 2, 3, 4, 5, 6]; // lundi -> samedi, fermé dimanche

async function createProfessional(opts: {
  name: string;
  businessName: string;
  email: string;
  accentColor: string;
  slug: string;
  services: { name: string; durationMinutes: number; price: number }[];
}) {
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const professional = await prisma.professional.create({
    data: {
      name: opts.name,
      businessName: opts.businessName,
      email: opts.email,
      passwordHash,
      accentColor: opts.accentColor,
      slug: opts.slug,
      services: { create: opts.services },
      workingHours: {
        create: WEEKDAYS_OPEN.map((weekday) => ({
          weekday,
          startMinutes: 9 * 60,
          endMinutes: 19 * 60,
        })),
      },
    },
  });

  const client = await prisma.client.create({
    data: {
      professionalId: professional.id,
      firstName: "Cliente",
      lastName: "Demo",
      phone: "0600000000",
      token: nanoid(24),
    },
  });

  return { professional, client };
}

async function main() {
  const prothesiste1 = await createProfessional({
    name: "Léa",
    businessName: "Léa Nail Art",
    email: "lea@example.com",
    accentColor: "#d94f70",
    slug: "lea-nail-art",
    services: [
      { name: "Pose gel", durationMinutes: 90, price: 45 },
      { name: "Remplissage", durationMinutes: 60, price: 35 },
      { name: "Nail art (option)", durationMinutes: 30, price: 10 },
    ],
  });

  const prothesiste2 = await createProfessional({
    name: "Inès",
    businessName: "Inès Beauté des Mains",
    email: "ines@example.com",
    accentColor: "#8a5cf6",
    slug: "ines-beaute-des-mains",
    services: [
      { name: "Pose résine", durationMinutes: 90, price: 50 },
      { name: "Manucure simple", durationMinutes: 45, price: 25 },
    ],
  });

  const coiffeuse = await createProfessional({
    name: "Sarah",
    businessName: "Sarah Coiffure",
    email: "sarah@example.com",
    accentColor: "#2f9e6e",
    slug: "sarah-coiffure",
    services: [
      { name: "Coupe femme", durationMinutes: 45, price: 38 },
      { name: "Coupe + brushing", durationMinutes: 75, price: 55 },
      { name: "Coloration", durationMinutes: 120, price: 70 },
    ],
  });

  console.log("\nComptes professionnels créés (mot de passe: demo1234) :");
  for (const { professional, client } of [prothesiste1, prothesiste2, coiffeuse]) {
    console.log(`\n- ${professional.businessName}`);
    console.log(`  Connexion pro : ${professional.email} / demo1234`);
    console.log(`  Lien cliente démo : /c/${client.token}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
