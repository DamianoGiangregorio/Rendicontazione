// backend/src/passport.js
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

passport.use(new GoogleStrategy(
  {
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  process.env.GOOGLE_REDIRECT_URI,
  },
  async (_accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;

      // Upsert: crea o aggiorna l'utente
      const user = await prisma.user.upsert({
        where: { googleId: profile.id },
        update: {
          accessToken:  _accessToken,
          refreshToken: refreshToken ?? undefined,
          name:    profile.displayName,
          picture: profile.photos?.[0]?.value,
        },
        create: {
          googleId:     profile.id,
          email:        email,
          name:         profile.displayName,
          picture:      profile.photos?.[0]?.value,
          accessToken:  _accessToken,
          refreshToken: refreshToken,
        },
      });

      done(null, user);
    } catch (err) {
      done(err, null);
    }
  }
));

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});
