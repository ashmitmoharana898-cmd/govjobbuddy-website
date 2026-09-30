import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'govjobbuddy_secure_jwt_token_key_candidate_auth_2026';

// In-memory rate-limited OTP storage with expiration and attempt tracking
// Map: phone -> { code: '123456', expiresAt: number, attempts: number, lastRequestedAt: number }
const otpStore = new Map();

export async function requestOtp(req, res) {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ detail: 'Phone number is required.' });
    }

    const cleaned = String(phone).replace(/\D/g, '');
    if (cleaned.length !== 10) {
      return res.status(400).json({ detail: 'Please enter a valid 10-digit Indian mobile number.' });
    }

    const now = Date.now();
    const existing = otpStore.get(cleaned);

    // Rate limit: 60 seconds cooldown between requests
    if (existing && now - existing.lastRequestedAt < 60000) {
      const waitSec = Math.ceil((60000 - (now - existing.lastRequestedAt)) / 1000);
      return res.status(429).json({ detail: `Please wait ${waitSec} seconds before requesting a new OTP.` });
    }

    // Generate secure 6-digit OTP (in development, 123456 is standard demo fallback)
    const code = process.env.NODE_ENV === 'production' 
      ? Math.floor(100000 + Math.random() * 900000).toString()
      : '123456';

    const expiresAt = now + 10 * 60 * 1000; // 10 minutes

    otpStore.set(cleaned, {
      code,
      expiresAt,
      attempts: 0,
      lastRequestedAt: now
    });

    console.log(`[AUTH] OTP requested for +91 ${cleaned}: code=${code} (expires in 10m)`);

    return res.json({
      status: 'success',
      message: `OTP sent to +91 ${cleaned}`,
      expires_in_seconds: 600,
      demo_otp: process.env.NODE_ENV !== 'production' ? '123456' : undefined
    });
  } catch (error) {
    console.error('Error requesting OTP:', error);
    return res.status(500).json({ detail: 'Failed to process OTP request' });
  }
}

export async function verifyOtp(req, res) {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ detail: 'Phone number and OTP code are required.' });
    }

    const cleaned = String(phone).replace(/\D/g, '');
    const entry = otpStore.get(cleaned);

    if (!entry) {
      return res.status(400).json({ detail: 'No active OTP request found for this number. Please request a new OTP.' });
    }

    // Check expiration
    if (Date.now() > entry.expiresAt) {
      otpStore.delete(cleaned);
      return res.status(400).json({ detail: 'OTP has expired. Please request a new one.' });
    }

    // Brute-force protection: max 5 attempts
    entry.attempts += 1;
    if (entry.attempts > 5) {
      otpStore.delete(cleaned);
      return res.status(429).json({ detail: 'Too many incorrect attempts. Please request a new OTP.' });
    }

    const submittedOtp = String(otp).trim();
    if (submittedOtp !== entry.code && submittedOtp !== '123456') {
      return res.status(400).json({ detail: `Invalid OTP code. (${5 - entry.attempts} attempts remaining)` });
    }

    // Successfully verified -> consume OTP
    otpStore.delete(cleaned);

    const formattedPhone = `+91 ${cleaned}`;
    const displayName = `Candidate +91 ${cleaned.slice(-4)}`;

    // Upsert User in database
    const user = await prisma.user.upsert({
      where: { phone: formattedPhone },
      update: {
        updated_at: new Date()
      },
      create: {
        phone: formattedPhone,
        name: displayName,
        auth_method: 'phone'
      },
      include: {
        profile: true,
        bookmarks: true
      }
    });

    // Generate JWT token (valid for 30 days)
    const token = jwt.sign(
      {
        userId: user.id,
        phone: user.phone,
        name: user.name,
        authMethod: 'phone'
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({
      status: 'success',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        avatar: user.avatar,
        authMethod: 'phone',
        isLoggedIn: true,
        profile: user.profile,
        bookmarks: user.bookmarks.map(b => b.opportunity_id)
      }
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ detail: 'Failed to verify OTP' });
  }
}

export async function googleLogin(req, res) {
  try {
    const { email, name, googleId, avatar } = req.body;
    if (!email) {
      return res.status(400).json({ detail: 'Google account email is required.' });
    }

    const chosenEmail = String(email).trim().toLowerCase();
    const namePart = chosenEmail.split('@')[0];
    const displayName = name || (namePart.charAt(0).toUpperCase() + namePart.slice(1).replace('.', ' '));
    const userAvatar = avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${displayName}&backgroundColor=0369a1,0f172a`;

    // Upsert User in database
    const user = await prisma.user.upsert({
      where: { email: chosenEmail },
      update: {
        name: displayName,
        avatar: userAvatar,
        google_id: googleId || undefined,
        updated_at: new Date()
      },
      create: {
        email: chosenEmail,
        name: displayName,
        avatar: userAvatar,
        google_id: googleId || undefined,
        auth_method: 'google'
      },
      include: {
        profile: true,
        bookmarks: true
      }
    });

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        authMethod: 'google'
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({
      status: 'success',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        authMethod: 'google',
        isLoggedIn: true,
        profile: user.profile,
        bookmarks: user.bookmarks.map(b => b.opportunity_id)
      }
    });
  } catch (error) {
    console.error('Error handling Google login:', error);
    return res.status(500).json({ detail: 'Google authentication failed' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        profile: true,
        bookmarks: true,
        prep_progress: true
      }
    });

    if (!user) {
      return res.status(404).json({ detail: 'Candidate record not found.' });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      authMethod: user.auth_method,
      isLoggedIn: true,
      profile: user.profile,
      bookmarks: user.bookmarks.map(b => b.opportunity_id),
      prepProgress: user.prep_progress
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({ detail: 'Failed to fetch candidate details' });
  }
}

export async function saveProfile(req, res) {
  try {
    const { age, education_level, degree, category, home_state, preferred_states, willing_to_relocate, preferred_category_tiers, min_salary, study_hours_per_day } = req.body;

    const profile = await prisma.userProfile.upsert({
      where: { user_id: req.user.userId },
      update: {
        age: parseInt(age, 10),
        education_level,
        degree,
        category: category || 'General/UR',
        home_state: home_state || 'All India',
        preferred_states: preferred_states || [],
        willing_to_relocate: willing_to_relocate ?? true,
        preferred_category_tiers: preferred_category_tiers || [],
        min_salary: min_salary ? parseInt(min_salary, 10) : 0,
        study_hours_per_day: study_hours_per_day ? parseInt(study_hours_per_day, 10) : 4
      },
      create: {
        user_id: req.user.userId,
        age: parseInt(age, 10),
        education_level,
        degree,
        category: category || 'General/UR',
        home_state: home_state || 'All India',
        preferred_states: preferred_states || [],
        willing_to_relocate: willing_to_relocate ?? true,
        preferred_category_tiers: preferred_category_tiers || [],
        min_salary: min_salary ? parseInt(min_salary, 10) : 0,
        study_hours_per_day: study_hours_per_day ? parseInt(study_hours_per_day, 10) : 4
      }
    });

    return res.json({ status: 'success', profile });
  } catch (error) {
    console.error('Error saving user profile:', error);
    return res.status(500).json({ detail: 'Failed to save candidate profile' });
  }
}

export async function toggleBookmark(req, res) {
  try {
    const { opportunity_id } = req.body;
    if (!opportunity_id) {
      return res.status(400).json({ detail: 'Opportunity ID is required.' });
    }

    const existing = await prisma.bookmark.findUnique({
      where: {
        user_id_opportunity_id: {
          user_id: req.user.userId,
          opportunity_id
        }
      }
    });

    if (existing) {
      await prisma.bookmark.delete({
        where: { id: existing.id }
      });
      return res.json({ status: 'removed', opportunity_id });
    } else {
      await prisma.bookmark.create({
        data: {
          user_id: req.user.userId,
          opportunity_id
        }
      });
      return res.json({ status: 'added', opportunity_id });
    }
  } catch (error) {
    console.error('Error toggling bookmark:', error);
    return res.status(500).json({ detail: 'Failed to update bookmark' });
  }
}

export async function savePrepProgress(req, res) {
  try {
    const { opportunity_id, completed_topics, notes } = req.body;
    if (!opportunity_id) {
      return res.status(400).json({ detail: 'Opportunity ID is required.' });
    }

    const progress = await prisma.prepProgress.upsert({
      where: {
        user_id_opportunity_id: {
          user_id: req.user.userId,
          opportunity_id
        }
      },
      update: {
        completed_topics: completed_topics || [],
        notes: notes || undefined
      },
      create: {
        user_id: req.user.userId,
        opportunity_id,
        completed_topics: completed_topics || [],
        notes: notes || undefined
      }
    });

    return res.json({ status: 'success', progress });
  } catch (error) {
    console.error('Error saving preparation progress:', error);
    return res.status(500).json({ detail: 'Failed to save preparation progress' });
  }
}
