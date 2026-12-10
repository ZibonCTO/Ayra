import { EntityKind, Language } from './types';

export interface Translations {
  gameTitle: string;
  gameSubtitle: string;
  startGame: string;
  resumeGame: string;
  pauseGame: string;
  playAgain: string;
  backToMenu: string;
  fieldGuide: string;
  outfits: string;
  close: string;
  soundOn: string;
  soundOff: string;
  helperJumpLabel: string;
  helperJumpDesc: string;
  jumpBtn: string;
  sweepBtn: string;
  jumpHint: string;
  sweepHint: string;
  heartsLabel: string;
  energyLabel: string;
  staminaLabel: string;
  nutritionLabel: string;
  coinsLabel: string;
  scoreLabel: string;
  stageLabel: string;
  distanceLabel: string;
  highScoreLabel: string;
  totalCoinsLabel: string;
  positiveLabel: string;
  clearedLabel: string;
  leapsLabel: string;
  foodsLabel: string;
  pausedTitle: string;
  gameOverTitle: string;
  gameOverSubtitle: string;
  stageClearTitle: string;
  continueRun: string;
  newRecord: string;
  unlockCost: string;
  unlocked: string;
  selected: string;
  selectOutfit: string;
  notEnoughCoins: string;
  guideIntro: string;
  guideSectionWild: string;
  guideSectionFood: string;
  guideSectionPositive: string;
  guideSectionNegative: string;
  stageNames: string[];
  tigerSpotWarning: string;
  lionSpotWarning: string;
  nutritionFullHeart: string;
  jumpOverTiger: string;
  jumpOverLion: string;
  clearedNegative: string;
  bumpAnimal: string;
  bumpNegative: string;
  lowEnergy: string;
  entityTips: Record<EntityKind, { title: string; effect: string; tip: string }>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  bn: {
    gameTitle: 'আইরার পথচলা',
    gameSubtitle: 'রাস্তা পার হও, বাঘ-সিংহ দেখে লাফ দাও, পুষ্টিকর খাবার ও ইতিবাচক গুণ সংগ্রহ করো!',
    startGame: 'খেলা শুরু করো',
    resumeGame: 'আবার খেলো',
    pauseGame: 'বিরতি',
    playAgain: 'আবার খেলি',
    backToMenu: 'মূল পাতায় যাও',
    fieldGuide: 'শেখার গাইড',
    outfits: 'পোশাক বদল',
    close: 'বন্ধ করো',
    soundOn: 'শব্দ চালু',
    soundOff: 'শব্দ বন্ধ',
    helperJumpLabel: 'সহজ অটো-লাফ (ছোটদের জন্য)',
    helperJumpDesc: 'চালু করলে বাঘ বা সিংহ দেখলে আইরা নিজেই লাফ দেবে',
    jumpBtn: 'লাফ দাও',
    sweepBtn: 'সরাও',
    jumpHint: 'Space / ↑ / ট্যাপ',
    sweepHint: 'E / → / ক্লিন',
    heartsLabel: 'জীবন',
    energyLabel: 'শক্তি',
    staminaLabel: 'স্ট্যামিনা',
    nutritionLabel: 'পুষ্টি',
    coinsLabel: 'কয়েন',
    scoreLabel: 'স্কোর',
    stageLabel: 'অধ্যায়',
    distanceLabel: 'দূরত্ব',
    highScoreLabel: 'সর্বোচ্চ স্কোর',
    totalCoinsLabel: 'মোট কয়েন',
    positiveLabel: 'ইতিবাচক',
    clearedLabel: 'সরানো হয়েছে',
    leapsLabel: 'বাঘ/সিংহ পার',
    foodsLabel: 'খাবার',
    pausedTitle: 'খেলা থামানো হয়েছে',
    gameOverTitle: 'দারুণ খেলেছ!',
    gameOverSubtitle: 'আবার চেষ্টা করে আরও বেশি পুষ্টি, কয়েন ও ইতিবাচক পয়েন্ট অর্জন করো।',
    stageClearTitle: 'অধ্যায় সম্পন্ন!',
    continueRun: 'এগিয়ে চলো',
    newRecord: 'নতুন রেকর্ড!',
    unlockCost: 'কয়েন লাগবে',
    unlocked: 'সংগ্রহ করা আছে',
    selected: 'নির্বাচিত',
    selectOutfit: 'পরো',
    notEnoughCoins: 'আরও কয়েন জমাও',
    guideIntro: 'খেলার নিয়ম খুব সহজ—স্বাস্থ্যকর খাবার আর ভালো অভ্যাস নাও, বাঘ-সিংহ দেখলে লাফ দাও, আর খারাপ জিনিস সরিয়ে ফেলো!',
    guideSectionWild: 'বন্য প্রাণী (লাফ দিয়ে পার হও)',
    guideSectionFood: 'স্বাস্থ্যকর খাবার ও হার্ট (শক্তি, স্ট্যামিনা, পুষ্টি ও জীবন)',
    guideSectionPositive: 'ইতিবাচক দিক (ভালো অভ্যাস)',
    guideSectionNegative: 'নেতিবাচক আইটেম (সরাও বা এড়িয়ে চলো)',
    stageNames: ['সকালের গ্রামের রাস্তা', 'সবুজ বনপথ', 'রোদেলা নদীর ধার', 'রঙিন উৎসবের পথ'],
    tigerSpotWarning: 'বাঘ! লাফ দাও!',
    lionSpotWarning: 'সিংহ! বড় লাফ!',
    nutritionFullHeart: '১০০% পুষ্টি! +১ জীবন!',
    jumpOverTiger: 'বাহ! বাঘ পার! +৪০',
    jumpOverLion: 'সাহসী লাফ! সিংহ পার! +৫০',
    clearedNegative: 'পরিষ্কার! নেতিবাচক সরানো হয়েছে!',
    bumpAnimal: 'সাবধান! বাঘ বা সিংহের গায়ে লেগেছে!',
    bumpNegative: 'ওহ! নেতিবাচক জিনিস সরাতে ভুলে গেছ!',
    lowEnergy: 'শক্তি কমে গেছে—স্বাস্থ্যকর খাবার খাও!',
    entityTips: {
      tiger: { title: 'বাঘ', effect: 'লাফ দিয়ে পার হও', tip: 'রাস্তায় বাঘ দেখলে সময়মতো লাফ দাও!' },
      lion: { title: 'সিংহ', effect: 'লাফ দিয়ে পার হও', tip: 'সিংহ দেখলেই আইরা সতর্ক হয়—উঁচু লাফ দাও!' },
      food_apple: { title: 'তাজা আপেল', effect: '+শক্তি +পুষ্টি', tip: 'আপেল শরীরকে সুস্থ ও সতেজ রাখে।' },
      food_carrot: { title: 'গাজর', effect: '+পুষ্টি +স্ট্যামিনা', tip: 'গাজর চোখের দৃষ্টি ভালো রাখে।' },
      food_milk: { title: 'দুধ', effect: '+শক্তি +পুষ্টি', tip: 'দুধ হাড় ও শরীর মজবুত করে।' },
      food_banana: { title: 'কলা', effect: '+শক্তি +স্ট্যামিনা', tip: 'কলা দ্রুত খেলার শক্তি জোগায়।' },
      food_egg: { title: 'ডিম', effect: '+স্ট্যামিনা +পুষ্টি', tip: 'ডিমে থাকা প্রোটিন শরীর গঠন করে।' },
      positive_book: { title: 'বই ও জ্ঞান', effect: '+ইতিবাচক +স্কোর', tip: 'প্রতিদিন পড়লে বুদ্ধি ও জ্ঞান বাড়ে।' },
      positive_water: { title: 'বিশুদ্ধ পানি', effect: '+স্ট্যামিনা +ইতিবাচক', tip: 'পর্যাপ্ত পানি পান করলে ক্লান্তি দূর হয়।' },
      positive_smile: { title: 'দয়া ও হাসি', effect: '+ইতিবাচক +শক্তি', tip: 'সবার সাথে ভালো ব্যবহার মন ভালো রাখে।' },
      positive_clean: { title: 'পরিচ্ছন্নতা', effect: '+ইতিবাচক +পুষ্টি', tip: 'হাত ধোয়া ও পরিষ্কার থাকা সুস্থ রাখে।' },
      heart: { title: 'জীবন হার্ট', effect: '+১ জীবন (হার্ট)', tip: 'অতিরিক্ত জীবন পেলে আরও অনেক দূর যাওয়া যায়!' },
      coin: { title: 'সোনালি কয়েন', effect: '+১ কয়েন +স্কোর', tip: 'কয়েন জমিয়ে নতুন রঙিন পোশাক নেওয়া যায়।' },
      neg_junk: { title: 'জাঙ্ক ফুড ও সোডা', effect: 'সরাও! (শক্তি কমায়)', tip: 'অতিরিক্ত জাঙ্ক ফুড শরীরকে অলস করে—সরাও বা এড়িয়ে চলো।' },
      neg_trash: { title: 'প্লাস্টিক আবর্জনা', effect: 'সরাও! (রাস্তা নোংরা করে)', tip: 'রাস্তা পরিষ্কার রাখতে আবর্জনা ঝেঁটিয়ে সরিয়ে দাও!' },
      neg_smoke: { title: 'কালো ধোঁয়া ও দূষণ', effect: 'সরাও! (স্ট্যামিনা কমায়)', tip: 'দূষণ থেকে বাঁচতে পরিচ্ছন্ন তরঙ্গ দিয়ে সরিয়ে দাও।' },
    },
  },
  en: {
    gameTitle: "Aira's Sunny Path",
    gameSubtitle: 'Cross the cheerful road, leap over tigers and lions, gather healthy food & positive habits, and sweep away negatives!',
    startGame: 'Start Game',
    resumeGame: 'Resume',
    pauseGame: 'Pause',
    playAgain: 'Play Again',
    backToMenu: 'Main Menu',
    fieldGuide: 'Learning Guide',
    outfits: 'Outfits',
    close: 'Close',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    helperJumpLabel: 'Kids Auto-Leap Helper',
    helperJumpDesc: 'When enabled, Aira automatically jumps when she spots a tiger or lion',
    jumpBtn: 'Jump',
    sweepBtn: 'Sweep Away',
    jumpHint: 'Space / ↑ / Tap',
    sweepHint: 'E / → / Sweep',
    heartsLabel: 'Hearts',
    energyLabel: 'Energy',
    staminaLabel: 'Stamina',
    nutritionLabel: 'Nutrition',
    coinsLabel: 'Coins',
    scoreLabel: 'Score',
    stageLabel: 'Stage',
    distanceLabel: 'Distance',
    highScoreLabel: 'Best Score',
    totalCoinsLabel: 'Total Coins',
    positiveLabel: 'Positives',
    clearedLabel: 'Cleared',
    leapsLabel: 'Wild Leaps',
    foodsLabel: 'Foods',
    pausedTitle: 'Game Paused',
    gameOverTitle: 'Wonderful Adventure!',
    gameOverSubtitle: 'Play again to collect even more healthy food, coins, and positive habits.',
    stageClearTitle: 'Stage Complete!',
    continueRun: 'Keep Going',
    newRecord: 'New High Score!',
    unlockCost: 'Coins needed',
    unlocked: 'Owned',
    selected: 'Equipped',
    selectOutfit: 'Wear',
    notEnoughCoins: 'Collect more coins',
    guideIntro: 'Simple rules: collect healthy food & positive habits, jump over tigers & lions, and sweep away negative items!',
    guideSectionWild: 'Wild Animals (Jump Over)',
    guideSectionFood: 'Healthy Food & Hearts (Energy, Stamina, Nutrition & Lives)',
    guideSectionPositive: 'Positive Habits (Earn Points)',
    guideSectionNegative: 'Negative Items (Sweep Away!)',
    stageNames: ['Morning Village Road', 'Green Forest Trail', 'Sunny Riverside', 'Festival Lantern Path'],
    tigerSpotWarning: 'Tiger! Jump!',
    lionSpotWarning: 'Lion! Leap!',
    nutritionFullHeart: '100% Nutrition! +1 Heart!',
    jumpOverTiger: 'Great Tiger Leap! +40',
    jumpOverLion: 'Brave Lion Leap! +50',
    clearedNegative: 'Clean! Negative Swept Away!',
    bumpAnimal: 'Watch out! Bumped into a wild cat!',
    bumpNegative: 'Oops! Remember to sweep negative items away!',
    lowEnergy: 'Energy is low—grab healthy food!',
    entityTips: {
      tiger: { title: 'Tiger', effect: 'Jump Over', tip: 'Spot the tiger ahead and leap cleanly over it!' },
      lion: { title: 'Lion', effect: 'Jump Over', tip: 'When you see a lion, make a big brave jump!' },
      food_apple: { title: 'Fresh Apple', effect: '+Energy +Nutrition', tip: 'Apples keep your body healthy and fresh.' },
      food_carrot: { title: 'Crunchy Carrot', effect: '+Nutrition +Stamina', tip: 'Carrots help keep your eyesight sharp.' },
      food_milk: { title: 'Milk Bottle', effect: '+Energy +Nutrition', tip: 'Milk helps build strong bones.' },
      food_banana: { title: 'Banana', effect: '+Energy +Stamina', tip: 'Bananas give quick energy for playing.' },
      food_egg: { title: 'Egg', effect: '+Stamina +Nutrition', tip: 'Protein in eggs helps you grow strong.' },
      positive_book: { title: 'Book & Learning', effect: '+Positive +Score', tip: 'Reading grows curiosity and wisdom.' },
      positive_water: { title: 'Clean Water', effect: '+Stamina +Positive', tip: 'Drinking clean water keeps you hydrated.' },
      positive_smile: { title: 'Kindness', effect: '+Positive +Energy', tip: 'A kind smile brightens everyone’s day.' },
      positive_clean: { title: 'Cleanliness', effect: '+Positive +Nutrition', tip: 'Clean habits protect your health.' },
      heart: { title: 'Extra Heart', effect: '+1 Heart (Life)', tip: 'Extra hearts let you explore even further!' },
      coin: { title: 'Gold Coin', effect: '+1 Coin +Score', tip: 'Save coins to unlock colorful outfits.' },
      neg_junk: { title: 'Junk Food', effect: 'Sweep! (Drains Energy)', tip: 'Too much junk food slows you down—sweep it away!' },
      neg_trash: { title: 'Litter & Plastic', effect: 'Sweep! (Pollutes Road)', tip: 'Use Sweep to keep the village road clean!' },
      neg_smoke: { title: 'Dark Smog', effect: 'Sweep! (Drains Stamina)', tip: 'Sweep away pollution to breathe fresh air!' },
    },
  },
};
