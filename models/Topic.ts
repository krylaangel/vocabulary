import mongoose, { Schema } from "mongoose";
import {DEFAULT_TOPIC_COLOR} from "@/lib/constants/vocabulary";

const TopicSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    color: {
      type: String,
      trim: true,
      default: DEFAULT_TOPIC_COLOR,
    },
    icon: {
      type: String,
      default: "📚",
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    normalizedTitle: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);
export function normalizeTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}
TopicSchema.pre("validate", function () {
  if (this.title) {
    this.normalizedTitle = normalizeTitle(this.title);
  }
});

TopicSchema.index({ userId: 1, normalizedTitle: 1 }, { unique: true });

const Topic = mongoose.models.Topic || mongoose.model("Topic", TopicSchema);

export default Topic;
