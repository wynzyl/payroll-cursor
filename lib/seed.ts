import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seed() {
    await prisma.employee.createMany({
        data: [
            {
            firstName: "Eric",
            lastName: "Sangalang",
            email: "eric@example.com",
            position: "Master Cutter",
            dailyRate: 550,
            },
            {
            firstName: "Gerwil",
            lastName: "Cayabyab",
            email: "gerwil@example.com",
            position: "Layout Artist",
            dailyRate: 700,
            },
            {
            firstName: "Marites",
            lastName: "Valdez",
            email: "Marites@example.com",
            position: "Machine Operator",
            dailyRate: 500,
            },
            {
            firstName: "Rosemarie",
            lastName: "Egar",
            email: "rosemarie@example.com",
            position: "Machine Operator",
            dailyRate: 500,
            },
            {
            firstName: "Rachel",
            lastName: "Macalino",
            email: "chel@example.com",
            position: "Liason Officer",
            dailyRate: 400,
            },
            {
            firstName: "Marvin",
            lastName: "Casugay",
            email: "marvin@example.com",
            position: "Machine Operator",
            dailyRate: 450,
            },
            {
            firstName: "Darren",
            lastName: "Barreras",
            email: "darren@example.com",
            position: "Machine Operator",
            dailyRate: 450,
        },
    ]
});
}
    seed().then(() => {
    console.log('✅ Seeded successfully');
    prisma.$disconnect();
    process.exit(0);
}).catch(async (error) => {
    console.error('❌ Failed to seed:', error);
    await prisma.$disconnect();
    process.exit(1);
});
