const POSITIVE_KEYWORDS = [
  'amazing', 'excellent', 'great', 'wonderful', 'fantastic', 'delicious',
  'tasty', 'perfect', 'love', 'best', 'awesome', 'friendly', 'beautiful',
  'incredible', 'outstanding', 'superb', 'phenomenal', 'exceptional'
];

const NEGATIVE_KEYWORDS = [
  'slow', 'wait', 'cold', 'rude', 'bad', 'terrible', 'awful', 'disappointing',
  'poor', 'worst', 'horrible', 'unacceptable', 'overpriced', 'dirty', 'noisy'
];

const FOOD_KEYWORDS = ['food', 'dish', 'meal', 'taste', 'flavor', 'menu', 'cuisine', 'cook', 'chef'];
const SERVICE_KEYWORDS = ['service', 'staff', 'waiter', 'server', 'team', 'host', 'manager'];
const SPEED_KEYWORDS = ['slow', 'wait', 'waiting', 'long time', 'late', 'quick', 'fast', 'efficient'];

export interface ReplySuggestion {
  text: string;
  tone: 'grateful' | 'apologetic' | 'professional' | 'warm';
}

export function generateAIReplySuggestions(rating: number, feedback: string): ReplySuggestion[] {
  const text = (feedback || '').toLowerCase();

  const hasFoodMention = FOOD_KEYWORDS.some(kw => text.includes(kw));
  const hasServiceMention = SERVICE_KEYWORDS.some(kw => text.includes(kw));
  const hasSpeedMention = SPEED_KEYWORDS.some(kw => text.includes(kw));
  const hasPositiveKw = POSITIVE_KEYWORDS.some(kw => text.includes(kw));
  const hasNegativeKw = NEGATIVE_KEYWORDS.some(kw => text.includes(kw));

  // 5-star reviews
  if (rating === 5) {
    const suggestions: ReplySuggestion[] = [
      {
        text: "Thank you so much for your wonderful 5-star review! We're absolutely thrilled to know you had such an amazing experience. Your kind words inspire our entire team to keep delivering excellence. We can't wait to welcome you back!",
        tone: 'grateful'
      },
      {
        text: "Wow, thank you for this incredible review! It truly means the world to us. Our team works hard every day to create memorable experiences, and knowing we succeeded makes it all worthwhile. See you again soon!",
        tone: 'warm'
      }
    ];
    if (hasFoodMention) {
      suggestions.push({
        text: "Thank you for the 5 stars! We're so glad our culinary offerings delighted you. Our kitchen team puts tremendous care into every dish, and your feedback is the best reward we could ask for. Please come back soon!",
        tone: 'professional'
      });
    }
    if (hasServiceMention) {
      suggestions.push({
        text: "Thank you for recognizing our team's dedication! We're overjoyed to receive your 5-star review. Our staff strives to provide warm and attentive service to every guest. Your support motivates us every day!",
        tone: 'grateful'
      });
    }
    return suggestions.slice(0, 3);
  }

  // 4-star reviews
  if (rating === 4) {
    const suggestions: ReplySuggestion[] = [
      {
        text: "Thank you for your great 4-star review! We're really glad you had a positive experience with us. We always aim for 5 stars and would love to know if there's anything we can do to make your next visit even better!",
        tone: 'professional'
      },
      {
        text: "We really appreciate you taking the time to share your feedback! We're happy you enjoyed your visit. Your review helps us understand what we're doing right and where we can improve. Hope to see you again soon!",
        tone: 'warm'
      },
      {
        text: "Thank you for the 4-star feedback! We value your opinion greatly. We'd love to hear what would make your next experience a full 5 stars — your insights help us grow and serve our guests better.",
        tone: 'professional'
      }
    ];
    return suggestions;
  }

  // 3-star reviews
  if (rating === 3) {
    const suggestions: ReplySuggestion[] = [
      {
        text: "Thank you for your honest feedback. We appreciate you taking the time to share your experience with us. We're committed to continuous improvement and will use your insights to enhance our service. We hope to welcome you back and exceed your expectations!",
        tone: 'apologetic'
      },
      {
        text: "We sincerely appreciate your review. We understand that your experience wasn't everything it could have been, and we take that seriously. Our team is dedicated to improvement, and we'd love the opportunity to show you a better visit next time.",
        tone: 'professional'
      }
    ];
    if (hasSpeedMention) {
      suggestions.push({
        text: "Thank you for your feedback. We apologize that our service speed didn't meet your expectations on this occasion. We're actively working to improve our efficiency and ensure every guest is served promptly. We'd love a chance to make it right!",
        tone: 'apologetic'
      });
    }
    return suggestions;
  }

  // 1-2 star reviews
  const suggestions: ReplySuggestion[] = [
    {
      text: "We sincerely apologize that your experience did not meet our standards. Your feedback is truly valuable to us, and we take all concerns very seriously. Please know that we are actively addressing the issues you've raised. We would love the opportunity to make things right — please reach out to us directly.",
      tone: 'apologetic'
    },
    {
      text: "We're truly sorry to hear about your disappointing experience. This is absolutely not the standard we hold ourselves to, and we apologize unreservedly. Your feedback helps us identify areas that need immediate attention. We hope you'll give us another chance to show you what we're truly capable of.",
      tone: 'apologetic'
    }
  ];

  if (hasServiceMention) {
    suggestions.push({
      text: "We are deeply sorry that our service fell short of your expectations. This is not the experience we strive to provide. We are reviewing what happened and taking corrective action. Please accept our sincerest apologies, and we hope to have the opportunity to restore your confidence in us.",
      tone: 'apologetic'
    });
  }
  if (hasFoodMention) {
    suggestions.push({
      text: "We apologize that our food didn't meet your expectations. Quality is our highest priority, and we're troubled to learn that we fell short. We've shared your feedback with our kitchen team and are taking immediate steps to improve. We hope to have the opportunity to serve you better.",
      tone: 'apologetic'
    });
  }

  return suggestions;
}
