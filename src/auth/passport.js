import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } from '../config.js';
import { v4 as uuidv4 } from 'uuid';

export default function setupPassport() {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    console.warn('Google OAuth not configured (GOOGLE_CLIENT_ID / SECRET missing)');
    return;
  }

  passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: GOOGLE_CALLBACK_URL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const googleId = profile.id;
      const email = profile.emails?.[0]?.value;
      let user = await User.findOne({ googleId });
      if (!user && email) {
        user = await User.findOne({ email });
      }
      if (!user) {
        user = await User.create({
          email,
          googleId,
          did: `did:google:${uuidv4()}`
        });
      } else {
        if (!user.googleId) {
          user.googleId = googleId;
          await user.save();
        }
      }
      return done(null, user);
    } catch (err) {
      done(err, null);
    }
  }));
}
