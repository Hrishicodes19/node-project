export interface Booking {
  id: string;
  roomId: string;
  title: string;
  start: string; // ISO datetime
  end: string; // ISO datetime (exclusive)
  priority: number; // higher number = more important
}

export interface ConflictInfo {
  existingId: string;
  overlapStart: string;
  overlapEnd: string;
}

export interface BookingDecision {
  conflicts: ConflictInfo[];
  accepted: Booking[]; // zero or more final segments of the candidate that are accepted
}

/**
 * Decide how to place a candidate booking into a room with existing bookings.
 * - Consider only bookings for the same roomId.
 * - Intervals are half-open: [start, end)
 * - Overlap rule:
 *   - If candidate priority > existing priority: candidate can "carve out" time where it overlaps.
 *   - If equal or lower: the candidate is NOT allowed in that overlapping portion.
 * - The result must be deterministic and contain NO overlapping segments in `accepted`.
 */
export function evaluateBooking(
  existing: Booking[],
  candidate: Booking
): BookingDecision {
  // Filter to only bookings in the same room
  const sameRoomBookings = existing.filter(b => b.roomId === candidate.roomId);

  // Parse candidate times
  const candidateStart = new Date(candidate.start).getTime();
  const candidateEnd = new Date(candidate.end).getTime();

  // Find all conflicts
  const conflicts: ConflictInfo[] = [];
  const overlappingBookings: Array<{
    booking: Booking;
    overlapStart: number;
    overlapEnd: number;
  }> = [];

  for (const existingBooking of sameRoomBookings) {
    const existingStart = new Date(existingBooking.start).getTime();
    const existingEnd = new Date(existingBooking.end).getTime();

    // Check for overlap: [start, end) intervals overlap if
    // candidate.start < existing.end && candidate.end > existing.start
    if (candidateStart < existingEnd && candidateEnd > existingStart) {
      const overlapStart = Math.max(candidateStart, existingStart);
      const overlapEnd = Math.min(candidateEnd, existingEnd);

      conflicts.push({
        existingId: existingBooking.id,
        overlapStart: new Date(overlapStart).toISOString(),
        overlapEnd: new Date(overlapEnd).toISOString()
      });

      overlappingBookings.push({
        booking: existingBooking,
        overlapStart,
        overlapEnd
      });
    }
  }

  // If no conflicts, accept the whole candidate
  if (conflicts.length === 0) {
    return {
      conflicts: [],
      accepted: [candidate]
    };
  }

  // Sort overlapping bookings by start time
  overlappingBookings.sort((a, b) => a.overlapStart - b.overlapStart);

  // Build accepted segments
  const acceptedSegments: Array<{ start: number; end: number }> = [];
  let currentStart = candidateStart;

  for (const overlap of overlappingBookings) {
    // If there's a gap before this overlap, add it as an accepted segment
    if (currentStart < overlap.overlapStart) {
      acceptedSegments.push({
        start: currentStart,
        end: overlap.overlapStart
      });
    }

    // Check if candidate can carve out this overlap
    if (candidate.priority > overlap.booking.priority) {
      // Candidate has higher priority - it can occupy this overlap time
      acceptedSegments.push({
        start: overlap.overlapStart,
        end: overlap.overlapEnd
      });
      currentStart = overlap.overlapEnd;
    } else {
      // Candidate has equal or lower priority - cannot occupy this time
      // Skip this overlap entirely
      currentStart = Math.max(currentStart, overlap.overlapEnd);
    }
  }

  // If there's remaining time after all overlaps, add it
  if (currentStart < candidateEnd) {
    acceptedSegments.push({
      start: currentStart,
      end: candidateEnd
    });
  }

  // Merge adjacent segments and convert to Booking objects
  const mergedSegments = mergeAdjacentSegments(acceptedSegments);
  const accepted: Booking[] = mergedSegments.map((segment, index) => ({
    id: `${candidate.id}-segment-${index}`,
    roomId: candidate.roomId,
    title: candidate.title,
    start: new Date(segment.start).toISOString(),
    end: new Date(segment.end).toISOString(),
    priority: candidate.priority
  }));

  return {
    conflicts,
    accepted
  };
}

/**
 * Merge adjacent segments that are contiguous
 */
function mergeAdjacentSegments(
  segments: Array<{ start: number; end: number }>
): Array<{ start: number; end: number }> {
  if (segments.length === 0) {
    return [];
  }

  // Sort by start time
  const sorted = [...segments].sort((a, b) => a.start - b.start);
  const merged: Array<{ start: number; end: number }> = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];

    // If current segment starts exactly when last ends, merge them
    if (current.start === last.end) {
      last.end = current.end;
    } else {
      merged.push(current);
    }
  }

  return merged;
}

