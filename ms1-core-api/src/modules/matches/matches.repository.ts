import { eq, and, or } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { getDb, schema } from '../../db';

export class MatchesRepository {
  async getBusinessByIdAndUserId(businessId: string, userId: string) {
    const db = getDb();
    const result = await db
      .select()
      .from(schema.businesses)
      .where(and(
        eq(schema.businesses.id, businessId),
        eq(schema.businesses.userId, userId)
      ))
      .limit(1);
    return result[0] || null;
  }

  async getMatchesByBusinessId(businessId: string) {
    const db = getDb();
    return db
      .select()
      .from(schema.matches)
      .where(or(
        eq(schema.matches.sourceBusinessId, businessId),
        eq(schema.matches.targetBusinessId, businessId)
      ));
  }

  async getMatchById(matchId: string) {
    const db = getDb();
    const sourceBusiness = alias(schema.businesses, 'sourceBusiness');
    const targetBusiness = alias(schema.businesses, 'targetBusiness');

    const result = await db
      .select({
        match: schema.matches,
        sourceBusinessName: sourceBusiness.name,
        targetBusinessName: targetBusiness.name,
      })
      .from(schema.matches)
      .leftJoin(sourceBusiness, eq(schema.matches.sourceBusinessId, sourceBusiness.id))
      .leftJoin(targetBusiness, eq(schema.matches.targetBusinessId, targetBusiness.id))
      .where(eq(schema.matches.id, matchId))
      .limit(1);

    if (result.length > 0) {
      return {
        ...result[0].match,
        sourceBusinessName: result[0].sourceBusinessName,
        targetBusinessName: result[0].targetBusinessName,
      };
    }
    return null;
  }

  async getMatchBySubmissionId(submissionId: string) {
    const db = getDb();
    const sourceBusiness = alias(schema.businesses, 'sourceBusiness');
    const targetBusiness = alias(schema.businesses, 'targetBusiness');

    const result = await db
      .select({
        match: schema.matches,
        sourceBusinessName: sourceBusiness.name,
        targetBusinessName: targetBusiness.name,
      })
      .from(schema.matches)
      .leftJoin(sourceBusiness, eq(schema.matches.sourceBusinessId, sourceBusiness.id))
      .leftJoin(targetBusiness, eq(schema.matches.targetBusinessId, targetBusiness.id))
      .where(eq(schema.matches.submissionId, submissionId))
      .limit(1);

    if (result.length > 0) {
      return {
        ...result[0].match,
        sourceBusinessName: result[0].sourceBusinessName,
        targetBusinessName: result[0].targetBusinessName,
      };
    }
    return null;
  }

  async getOutreachDraftsByMatchId(matchId: string) {
    const db = getDb();
    return db
      .select()
      .from(schema.outreachDrafts)
      .where(eq(schema.outreachDrafts.matchId, matchId));
  }

  async getDealEventsByMatchId(matchId: string) {
    const db = getDb();
    return db
      .select()
      .from(schema.dealEvents)
      .where(eq(schema.dealEvents.matchId, matchId));
  }

  async getLogisticsBookingByMatchId(matchId: string) {
    const db = getDb();
    const result = await db
      .select({
        booking: schema.logisticsBookings,
        hauler: schema.haulers,
      })
      .from(schema.logisticsBookings)
      .leftJoin(
        schema.haulers,
        eq(schema.logisticsBookings.haulerId, schema.haulers.id)
      )
      .where(eq(schema.logisticsBookings.matchId, matchId))
      .limit(1);

    if (result.length > 0) {
      return {
        ...result[0].booking,
        hauler: result[0].hauler,
      };
    }
    return null;
  }
}

