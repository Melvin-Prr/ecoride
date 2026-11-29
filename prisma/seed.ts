import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

/**
 * Date `days` from today (negative for the past) at the given "HH:MM" time.
 * Trips are always relative to the day the seed runs, so the demo never goes stale.
 */
function dayAt(days: number, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

async function main() {
  console.log('🌱 Starting database seed...');
  console.log('⚠️  This resets all EcoRide data (demo seed).');

  // Reset in dependency order so the seed can be run again safely.
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.carpool.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.preference.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Password123!', 10);

  const user = (email: string, pseudo: string, role: 'ADMIN' | 'EMPLOYEE' | 'DRIVER' | 'PASSENGER' | 'PASSENGER_DRIVER', credits: number) =>
    prisma.user.create({ data: { email, pseudo, password, role, credits } });

  await user('admin@ecoride.com', 'Admin', 'ADMIN', 1000);
  await user('employee@ecoride.com', 'Employee', 'EMPLOYEE', 100);
  const driver1 = await user('driver@ecoride.com', 'JeanDriver', 'DRIVER', 50);
  const driver2 = await user('marie.eco@ecoride.com', 'MarieEco', 'PASSENGER_DRIVER', 75);
  const driver3 = await user('paul.green@ecoride.com', 'PaulGreen', 'DRIVER', 60);
  const passenger1 = await user('passenger@ecoride.com', 'Passenger1', 'PASSENGER', 50);
  const passenger2 = await user('lucie.voyage@ecoride.com', 'LucieVoyage', 'PASSENGER', 60);
  const passenger3 = await user('tom.travel@ecoride.com', 'TomTravel', 'PASSENGER', 80);
  console.log('✅ Users created: 8');

  const vehicle = (userId: string, licensePlate: string, firstRegistrationDate: string, brand: string, model: string, color: string, energyType: 'ELECTRIC' | 'HYBRID' | 'GASOLINE' | 'DIESEL', seats: number) =>
    prisma.vehicle.create({
      data: { userId, licensePlate, firstRegistrationDate: new Date(firstRegistrationDate), brand, model, color, energyType, seats },
    });

  const tesla = await vehicle(driver1.id, 'AB-123-CD', '2022-03-15', 'Tesla', 'Model 3', 'Blanc', 'ELECTRIC', 4);
  const prius = await vehicle(driver2.id, 'EF-456-GH', '2020-06-01', 'Toyota', 'Prius', 'Gris', 'HYBRID', 4);
  const zoe = await vehicle(driver3.id, 'IJ-789-KL', '2021-09-20', 'Renault', 'Zoe', 'Bleu', 'ELECTRIC', 4);
  const peugeot = await vehicle(driver1.id, 'MN-012-OP', '2019-01-10', 'Peugeot', '308', 'Noir', 'DIESEL', 5);
  console.log('✅ Vehicles created: 4');

  await prisma.preference.createMany({
    data: [
      { userId: driver1.id, smokingAllowed: false, petsAllowed: true, musicAllowed: true, talkingAllowed: true, customPreferences: ['Pause toutes les 2 heures'] },
      { userId: driver2.id, smokingAllowed: false, petsAllowed: false, musicAllowed: true, talkingAllowed: true, customPreferences: [] },
      { userId: driver3.id, smokingAllowed: false, petsAllowed: true, musicAllowed: false, talkingAllowed: false, customPreferences: ['Pas de nourriture dans la voiture', 'Bagage cabine uniquement'] },
    ],
  });
  console.log('✅ Preferences created: 3');

  const trip = (driverId: string, vehicleId: string, departure: string, destination: string, days: number, departureTime: string, arrivalTime: string, availableSeats: number, pricePerSeat: number, status: 'PENDING' | 'COMPLETED' = 'PENDING') =>
    prisma.carpool.create({
      data: {
        driverId, vehicleId, departure, destination, departureTime, arrivalTime, availableSeats, pricePerSeat,
        platformPrice: pricePerSeat + 2,
        departureDate: dayAt(days, departureTime),
        status,
      },
    });

  // Upcoming trips, open for booking
  const parisLyon = await trip(driver1.id, tesla.id, 'Paris', 'Lyon', 3, '08:00', '12:00', 3, 25);
  const parisLyon2 = await trip(driver2.id, prius.id, 'Paris', 'Lyon', 5, '09:00', '13:00', 2, 30);
  await trip(driver3.id, zoe.id, 'Paris', 'Lyon', 8, '07:30', '11:30', 4, 22);
  const parisMarseille = await trip(driver1.id, peugeot.id, 'Paris', 'Marseille', 4, '06:00', '14:00', 3, 45);
  await trip(driver2.id, prius.id, 'Paris', 'Marseille', 7, '07:00', '15:00', 2, 50);
  await trip(driver3.id, zoe.id, 'Lyon', 'Marseille', 6, '10:00', '13:00', 3, 20);
  await trip(driver1.id, tesla.id, 'Bordeaux', 'Paris', 10, '08:00', '14:00', 4, 35);

  // Completed trips in the last 30 days, for history and the admin charts
  const pastTrip1 = await trip(driver1.id, tesla.id, 'Paris', 'Lyon', -10, '08:00', '12:00', 1, 25, 'COMPLETED');
  const pastTrip2 = await trip(driver2.id, prius.id, 'Lyon', 'Paris', -4, '15:00', '19:00', 3, 28, 'COMPLETED');
  console.log('✅ Carpools created: 9 (7 upcoming, 2 completed)');

  await prisma.booking.createMany({
    data: [
      { carpoolId: parisLyon.id, passengerId: passenger1.id, seats: 1, status: 'CONFIRMED' },
      { carpoolId: parisLyon2.id, passengerId: passenger2.id, seats: 1, status: 'CONFIRMED' },
      { carpoolId: parisMarseille.id, passengerId: passenger3.id, seats: 1, status: 'CONFIRMED' },
      // Waiting for the passenger to confirm the trip went well (US11 demo)
      { carpoolId: pastTrip1.id, passengerId: passenger1.id, seats: 1, status: 'CONFIRMED', validation: 'PENDING' },
      // Confirmed by the passenger, driver already paid
      { carpoolId: pastTrip1.id, passengerId: passenger2.id, seats: 2, status: 'CONFIRMED', confirmed: true, validation: 'VALIDATED', driverPaid: true },
      // Reported by the passenger, waiting for an employee (US12 demo)
      {
        carpoolId: pastTrip2.id, passengerId: passenger3.id, seats: 1, status: 'CONFIRMED', validation: 'REPORTED',
        reportComment: "Le chauffeur est arrivé avec 45 minutes de retard et a changé le point de dépose sans prévenir.",
      },
    ],
  });
  console.log('✅ Bookings created: 6 (1 trip to validate, 1 reported trip)');

  const lucieBooking = await prisma.booking.findFirstOrThrow({
    where: { carpoolId: pastTrip1.id, passengerId: passenger2.id },
  });

  await prisma.review.createMany({
    data: [
      { rating: 5, comment: 'Excellent conducteur, très ponctuel et véhicule propre !', status: 'APPROVED', authorId: passenger1.id, recipientId: driver1.id },
      { rating: 4, comment: 'Bon trajet, musique un peu forte mais agréable.', status: 'APPROVED', authorId: passenger2.id, recipientId: driver1.id, carpoolId: pastTrip1.id, bookingId: lucieBooking.id },
      { rating: 5, comment: 'Super expérience, très écologique !', status: 'APPROVED', authorId: passenger3.id, recipientId: driver2.id },
      { rating: 3, comment: 'Trajet correct mais retard de 15 minutes au départ.', status: 'PENDING', authorId: passenger2.id, recipientId: driver3.id },
      { rating: 2, comment: "Conduite un peu sportive, pas très à l'aise.", status: 'PENDING', authorId: passenger3.id, recipientId: driver3.id },
    ],
  });
  console.log('✅ Reviews created: 5 (3 approved, 2 pending)');

  console.log('🎉 Database seeding completed!');
  console.log('');
  console.log('📧 Test accounts (password: Password123!):');
  console.log('  - Admin: admin@ecoride.com');
  console.log('  - Employee: employee@ecoride.com');
  console.log('  - Driver: driver@ecoride.com');
  console.log('  - Passenger: passenger@ecoride.com');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
