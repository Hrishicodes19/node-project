import { evaluateBooking, Booking, BookingDecision } from './index';

describe('evaluateBooking', () => {
  const roomId = 'room-1';

  describe('No overlap cases', () => {
    it('should accept whole candidate when no existing bookings', () => {
      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:00:00Z',
        end: '2024-01-01T11:00:00Z',
        priority: 5
      };

      const result = evaluateBooking([], candidate);

      expect(result.conflicts).toHaveLength(0);
      expect(result.accepted).toHaveLength(1);
      expect(result.accepted[0]).toEqual(candidate);
    });

    it('should accept whole candidate when no overlap with existing', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T08:00:00Z',
          end: '2024-01-01T09:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:00:00Z',
        end: '2024-01-01T11:00:00Z',
        priority: 5
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(0);
      expect(result.accepted).toHaveLength(1);
      expect(result.accepted[0]).toEqual(candidate);
    });

    it('should handle edge adjacency (no overlap)', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T11:00:00Z', // Starts exactly when existing ends
        end: '2024-01-01T12:00:00Z',
        priority: 5
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(0);
      expect(result.accepted).toHaveLength(1);
      expect(result.accepted[0]).toEqual(candidate);
    });
  });

  describe('Partial overlap cases', () => {
    it('should reject overlapping portion when candidate has lower priority', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z', // Overlaps with existing
        end: '2024-01-01T12:00:00Z',
        priority: 3 // Lower priority
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.conflicts[0].existingId).toBe('existing-1');
      expect(result.accepted).toHaveLength(1);
      // Should accept only the portion after the overlap
      expect(new Date(result.accepted[0].start).getTime()).toBe(
        new Date('2024-01-01T11:00:00Z').getTime()
      );
      expect(new Date(result.accepted[0].end).getTime()).toBe(
        new Date('2024-01-01T12:00:00Z').getTime()
      );
    });

    it('should accept overlapping portion when candidate has higher priority', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 3
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z', // Overlaps with existing
        end: '2024-01-01T12:00:00Z',
        priority: 5 // Higher priority
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.accepted).toHaveLength(1);
      // Should accept the whole candidate (carves out the overlap)
      expect(new Date(result.accepted[0].start).getTime()).toBe(
        new Date('2024-01-01T10:30:00Z').getTime()
      );
      expect(new Date(result.accepted[0].end).getTime()).toBe(
        new Date('2024-01-01T12:00:00Z').getTime()
      );
    });

    it('should reject overlapping portion when priorities are equal', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z',
        end: '2024-01-01T12:00:00Z',
        priority: 5 // Equal priority
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.accepted).toHaveLength(1);
      // Should reject the overlapping portion
      expect(new Date(result.accepted[0].start).getTime()).toBe(
        new Date('2024-01-01T11:00:00Z').getTime()
      );
    });
  });

  describe('Full overlap cases', () => {
    it('should fully reject candidate when fully overlapped with higher priority existing', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T12:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z',
        end: '2024-01-01T11:30:00Z',
        priority: 3 // Lower priority
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.accepted).toHaveLength(0);
    });

    it('should fully accept candidate when fully overlapped but has higher priority', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T12:00:00Z',
          priority: 3
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z',
        end: '2024-01-01T11:30:00Z',
        priority: 5 // Higher priority
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.accepted).toHaveLength(1);
      expect(result.accepted[0].start).toBe(candidate.start);
      expect(result.accepted[0].end).toBe(candidate.end);
    });
  });

  describe('Multiple overlaps', () => {
    it('should handle two overlaps correctly', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing 1',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T10:30:00Z',
          priority: 3
        },
        {
          id: 'existing-2',
          roomId,
          title: 'Existing 2',
          start: '2024-01-01T11:00:00Z',
          end: '2024-01-01T11:30:00Z',
          priority: 5 // Higher priority than candidate
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T09:30:00Z',
        end: '2024-01-01T12:00:00Z',
        priority: 4
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(2);
      
      // Should accept:
      // 1. Before first overlap: 09:30 - 10:00
      // 2. First overlap (candidate has higher priority): 10:00 - 10:30
      // 3. Between overlaps: 10:30 - 11:00
      // 4. Second overlap rejected (candidate has lower priority)
      // 5. After second overlap: 11:30 - 12:00
      
      // Segments should be merged where contiguous
      expect(result.accepted.length).toBeGreaterThan(0);
      
      // Verify no overlapping segments
      const acceptedTimes = result.accepted.map(b => ({
        start: new Date(b.start).getTime(),
        end: new Date(b.end).getTime()
      }));
      
      for (let i = 0; i < acceptedTimes.length; i++) {
        for (let j = i + 1; j < acceptedTimes.length; j++) {
          const a = acceptedTimes[i];
          const b = acceptedTimes[j];
          // Check no overlap
          expect(
            a.start >= b.end || a.end <= b.start
          ).toBe(true);
        }
      }
    });

    it('should split candidate into three parts when overlaps in middle', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:30:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5 // Higher priority
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:00:00Z',
        end: '2024-01-01T12:00:00Z',
        priority: 3
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(1);
      expect(result.accepted.length).toBe(2);
      
      // First segment: before overlap
      expect(new Date(result.accepted[0].end).getTime()).toBeLessThanOrEqual(
        new Date('2024-01-01T10:30:00Z').getTime()
      );
      
      // Second segment: after overlap
      expect(new Date(result.accepted[1].start).getTime()).toBeGreaterThanOrEqual(
        new Date('2024-01-01T11:00:00Z').getTime()
      );
    });
  });

  describe('Different room IDs', () => {
    it('should ignore bookings from different rooms', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId: 'room-2', // Different room
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId: 'room-1',
        title: 'Meeting',
        start: '2024-01-01T10:00:00Z',
        end: '2024-01-01T11:00:00Z',
        priority: 3
      };

      const result = evaluateBooking(existing, candidate);

      expect(result.conflicts).toHaveLength(0);
      expect(result.accepted).toHaveLength(1);
      expect(result.accepted[0]).toEqual(candidate);
    });
  });

  describe('Deterministic behavior', () => {
    it('should produce same results for same inputs', () => {
      const existing: Booking[] = [
        {
          id: 'existing-1',
          roomId,
          title: 'Existing',
          start: '2024-01-01T10:00:00Z',
          end: '2024-01-01T11:00:00Z',
          priority: 5
        }
      ];

      const candidate: Booking = {
        id: 'candidate-1',
        roomId,
        title: 'Meeting',
        start: '2024-01-01T10:30:00Z',
        end: '2024-01-01T12:00:00Z',
        priority: 3
      };

      const result1 = evaluateBooking(existing, candidate);
      const result2 = evaluateBooking(existing, candidate);

      expect(result1).toEqual(result2);
    });
  });
});

