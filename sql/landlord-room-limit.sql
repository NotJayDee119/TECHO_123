-- ============================================
-- Landlord Room Posting Limit Feature
-- ============================================
-- This script adds functionality to limit unverified landlords to 1 room post
-- Verified landlords can post unlimited rooms

-- Add a function to check room posting limit
CREATE OR REPLACE FUNCTION check_landlord_room_limit()
RETURNS TRIGGER AS $$
DECLARE
  landlord_verified BOOLEAN;
  current_room_count INTEGER;
  landlord_user_id UUID;
BEGIN
  -- Get the landlord_id from the boarding house
  SELECT landlord_id INTO landlord_user_id
  FROM boarding_houses
  WHERE id = NEW.boarding_house_id;

  -- Check if landlord is verified
  SELECT is_verified INTO landlord_verified
  FROM users
  WHERE id = landlord_user_id AND role = 'landlord';

  -- If landlord is not verified, check room count
  IF NOT landlord_verified THEN
    -- Count existing rooms for this landlord across all their boarding houses
    SELECT COUNT(*) INTO current_room_count
    FROM rooms r
    INNER JOIN boarding_houses bh ON r.boarding_house_id = bh.id
    WHERE bh.landlord_id = landlord_user_id;

    -- If trying to insert and already has 1 room, prevent it
    IF TG_OP = 'INSERT' AND current_room_count >= 1 THEN
      RAISE EXCEPTION 'Unverified landlords can only post 1 room. Please complete verification to post more rooms.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS enforce_room_limit ON rooms;

-- Create trigger to enforce room limit
CREATE TRIGGER enforce_room_limit
  BEFORE INSERT ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION check_landlord_room_limit();

-- Add a helper function to get landlord room count and limit
CREATE OR REPLACE FUNCTION get_landlord_room_info(landlord_user_id UUID)
RETURNS TABLE (
  is_verified BOOLEAN,
  current_room_count INTEGER,
  room_limit INTEGER,
  can_post_more BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.is_verified,
    (
      SELECT COUNT(*)::INTEGER
      FROM rooms r
      INNER JOIN boarding_houses bh ON r.boarding_house_id = bh.id
      WHERE bh.landlord_id = landlord_user_id
    ) as current_room_count,
    CASE 
      WHEN u.is_verified THEN -1  -- -1 means unlimited
      ELSE 1
    END as room_limit,
    CASE 
      WHEN u.is_verified THEN TRUE
      ELSE (
        SELECT COUNT(*) < 1
        FROM rooms r
        INNER JOIN boarding_houses bh ON r.boarding_house_id = bh.id
        WHERE bh.landlord_id = landlord_user_id
      )
    END as can_post_more
  FROM users u
  WHERE u.id = landlord_user_id AND u.role = 'landlord';
END;
$$ LANGUAGE plpgsql;

-- Example usage:
-- SELECT * FROM get_landlord_room_info('your-landlord-uuid-here');

COMMENT ON FUNCTION check_landlord_room_limit() IS 'Enforces room posting limits: unverified landlords can post 1 room, verified landlords have unlimited posts';
COMMENT ON FUNCTION get_landlord_room_info(UUID) IS 'Returns room posting information for a landlord including verification status, current count, limit, and whether they can post more';
