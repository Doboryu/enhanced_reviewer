import mongoose from 'mongoose';

const { Schema } = mongoose;

export const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;
export const SECURITY_QUESTIONS = Object.freeze({
  pet: 'What was the name of your first pet?',
  school: 'What was the name of your elementary school?',
  food: 'What is your favorite comfort food?',
  city: 'In what city were you born?',
  teacher: 'What was the last name of your favorite teacher?',
  game: 'What was the first video game or board game you loved?',
});
export const SECURITY_QUESTION_KEYS = Object.freeze(Object.keys(SECURITY_QUESTIONS));
export const COLOR_TEMPLATES = [
  'classic',
  'sky',
  'ocean',
  'forest',
  'berry',
  'sunset',
  'sepia',
  'mono',
  'crimson',
  'citrus',
  'violet',
  'slate',
];

export const userSchema = new Schema(
  {
    email: {
      type: String,
      required: false,
      lowercase: true,
      trim: true,
    },
    // Absent for Google-only accounts. Server-side only.
    passwordHash: {
      type: String,
      select: false,
    },
    // Sparse unique: many users have no googleId; absence must not collide.
    // select:false keeps it out of ordinary queries; auth flows opt in
    // explicitly via userRepository.findByGoogleId / findByIdForAuth.
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [USERNAME_PATTERN, 'username must be 3-24 chars of [a-z0-9_]'],
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    colorTemplate: {
      type: String,
      enum: COLOR_TEMPLATES,
      default: 'classic',
    },
    refreshTokenHash: {
      type: String,
      select: false,
    },
    securityQuestionKey: {
      type: String,
      enum: SECURITY_QUESTION_KEYS,
    },
    securityAnswerHash: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // Defense-in-depth: secrets/identity links never serialize,
        // even if a controller accidentally returns a full document.
        delete ret.passwordHash;
        delete ret.googleId;
        delete ret.refreshTokenHash;
        delete ret.securityAnswerHash;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.googleId;
        delete ret.refreshTokenHash;
        delete ret.securityAnswerHash;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Partial unique index on email so multiple username-only accounts (omitted email)
// never collide while duplicate non-empty emails remain rejected.
userSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } },
);

// Normalize identity fields (schema setters already lowercase/trim on
// assignment; this also covers values mutated directly before save).
userSchema.pre('save', function normalizeIdentity() {
  if (typeof this.email === 'string') {
    this.email = this.email.trim().toLowerCase();
  }
  if (typeof this.username === 'string') {
    this.username = this.username.trim().toLowerCase();
  }
});

export const User =
  mongoose.models.User ?? mongoose.model('User', userSchema);

export default User;
