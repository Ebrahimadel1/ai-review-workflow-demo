// Independent demo engine; no provider API or production data.
export function createReviewWorkflow(seed, provider) {
  if (!Array.isArray(seed) || seed.length > 100 || typeof provider !== "function") throw new Error("Invalid workflow setup");
  const reviews = new Map(), synced = new Map();
  for (const item of seed) {
    if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,40}$/.test(item.id) || reviews.has(item.id) || !Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5 || typeof item.comment !== "string" || !item.comment.trim() || item.comment.length > 1200) throw new Error("Invalid or duplicate review");
    reviews.set(item.id, {id:item.id,rating:item.rating,comment:item.comment,status:"pending",draft:""});
  }
  const get = id => {const review=reviews.get(id); if (!review) throw new Error("Unknown review"); return review;};
  const copy = item => ({...item});
  return {
    list: () => [...reviews.values()].map(copy),
    generate(id) {
      const review=get(id);
      if (!["pending","draft"].includes(review.status)) throw new Error("Only pending or draft reviews can generate a reply");
      const draft=provider(copy(review));
      if (typeof draft!=="string" || !draft.trim() || draft.length>1500) throw new Error("Invalid provider reply");
      review.draft=draft.trim();review.status="draft";return copy(review);
    },
    approve(id,text) {
      const review=get(id);
      if (review.status!=="draft") throw new Error("Generate a draft before approval");
      if (typeof text!=="string" || !text.trim() || text.length>1500) throw new Error("Reply must contain 1–1500 characters");
      review.draft=text.trim();review.status="approved";return copy(review);
    },
    sync(id) {
      const review=get(id);
      if (synced.has(id)) return copy(synced.get(id));
      if (review.status!=="approved") throw new Error("Human approval is required before synchronization");
      const row={reviewId:id,rating:review.rating,comment:review.comment,reply:review.draft};
      synced.set(id,row);review.status="synced";return copy(row);
    },
    rows:()=>[...synced.values()].map(copy)
  };
}

export function mockReplyProvider(review) {
  if(review.rating>=4) return "Thank you for sharing your experience. We're glad you enjoyed your visit and appreciate your feedback.";
  if(review.rating===3) return "Thank you for the balanced feedback. We appreciate your suggestions and will use them to improve future experiences.";
  return "Thank you for bringing this to our attention. We're sorry the experience did not meet expectations. Your feedback helps us identify where improvements are needed.";
}
