import { eq } from 'drizzle-orm';
import { getDb, schema } from '../../db';
import bcrypt from 'bcrypt';

export class AdminRepository {
  async getUnconfirmedVerificationRecords() {
    const db = getDb();
    return db
      .select()
      .from(schema.verificationRecords)
      .where(eq(schema.verificationRecords.confirmed, false));
  }

  async getProposedMatches() {
    const db = getDb();
    return db
      .select()
      .from(schema.matches)
      .where(eq(schema.matches.status, 'proposed'));
  }

  async getDealEventsOrdered() {
    const db = getDb();
    return db
      .select()
      .from(schema.dealEvents)
      .orderBy(schema.dealEvents.createdAt);
  }

  async getHaulers() {
    const db = getDb();
    return db.select().from(schema.haulers);
  }

  async createHauler(values: { id: string; name: string; contact: string; serviceArea: string }) {
    const db = getDb();
    await db.insert(schema.haulers).values(values);
  }

  async getAuditLog() {
    const db = getDb();
    return db.select().from(schema.dealEvents);
  }

  async getBusinesses() {
    const db = getDb();
    // Join businesses with users to include the email address
    const rows = await db
      .select({
        id: schema.businesses.id,
        userId: schema.businesses.userId,
        name: schema.businesses.name,
        type: schema.businesses.type,
        address: schema.businesses.address,
        lat: schema.businesses.lat,
        lng: schema.businesses.lng,
        phone: schema.businesses.phone,
        createdAt: schema.businesses.createdAt,
        email: schema.users.email,
        emailVerified: schema.users.emailVerified,
        role: schema.users.role,
      })
      .from(schema.businesses)
      .innerJoin(schema.users, eq(schema.businesses.userId, schema.users.id));
    return rows;
  }

  async resetUserPassword(userId: string, newPassword: string): Promise<void> {
    const db = getDb();
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await db
      .update(schema.users)
      .set({ passwordHash })
      .where(eq(schema.users.id, userId));
  }
}
