import mongoose from 'mongoose';

const { Schema } = mongoose;

export const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;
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
      required: true,
      unique: true,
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
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.googleId;
        delete ret.refreshTokenHash;
        delete ret.__v;
        return ret;
      },
    },
  },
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
