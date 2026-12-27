import mongoose from 'mongoose';

const { Schema } = mongoose;

export const PROGRESS_TERMS = ['prelim', 'midterm', 'prefinals', 'finals'];

export const progressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectId: {
      type: String,
      required: true,
      trim: true,
    },
    term: {
      type: String,
      required: true,
      enum: PROGRESS_TERMS,
    },
    // Term payload shape (lessons[], flashKnown[], quiz*, labSteps[],
    // last, lastView) is validated in progressService against the
    // current frontend term shape; the schema only requires presence.
    data: {
      type: Schema.Types.Mixed,
      required: true,
    },
    // Epoch milliseconds (client's Date.now()); service applies
    // last-write-wins per term when deciding whether to accept a write.
    clientUpdatedAt: {
      type: Number,
    },
  },
  { timestamps: true },
);

// One progress document per user+subject+term.
progressSchema.index(
  { userId: 1, subjectId: 1, term: 1 },
  { unique: true },
);

export const Progress =
  mongoose.models.Progress ?? mongoose.model('Progress', progressSchema);

export default Progress;
