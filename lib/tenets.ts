import type { Translatable } from "@/lib/i18n-content";

// The 22 tenets of the Foursquare Declaration of Faith, rendered on /tenets.
//
// Static content (no DB), same pattern as lib/leadership.ts: edit this file to
// change wording, no schema or migration. Titles, doctrinal substance and the
// scripture references are taken from the official Foursquare Declaration of
// Faith (the 22 articles). The English bodies below are faithful, plain-language
// statements of each article grounded in that source and its references; they
// are NOT verbatim reproductions of the official wording. Williams should review
// them and, if he wants the exact official phrasing, paste it in over the `en`
// string. `title`/`body` are translatable (English required; yo/pcm optional
// and fall back to English via pickLocale). Body is markdown (rendered via
// components/markdown.tsx).
export type Tenet = {
  number: number;
  title: Translatable;
  body: Translatable;
};

export const tenets: Tenet[] = [
  {
    number: 1,
    title: { en: "The Holy Scriptures" },
    body: {
      en: "We believe the Bible is the Word of God, inspired by the Holy Spirit and the all-sufficient rule for faith and practice (2 Timothy 3:16-17).",
    },
  },
  {
    number: 2,
    title: { en: "The Eternal Godhead" },
    body: {
      en: "We believe in one God, eternally existing in three persons: the Father, the Son and the Holy Spirit (2 Corinthians 13:14).",
    },
  },
  {
    number: 3,
    title: { en: "The Fall of Man" },
    body: {
      en: "We believe that man was created in the image of God but, by voluntary disobedience, fell from perfection, so that sin entered the world (Romans 5:12).",
    },
  },
  {
    number: 4,
    title: { en: "The Plan of Salvation" },
    body: {
      en: "We believe that God, in love, gave His only Son to die for sinners, securing pardon and salvation for all who believe (John 3:16; Romans 5:8).",
    },
  },
  {
    number: 5,
    title: { en: "Salvation through Grace" },
    body: {
      en: "We believe that we have no righteousness of our own and must come to God pleading the righteousness of Christ, saved by grace through faith (Ephesians 2:8).",
    },
  },
  {
    number: 6,
    title: { en: "Repentance and Acceptance" },
    body: {
      en: "We believe that upon genuine repentance and whole-hearted acceptance of Christ, we are justified before God (1 John 1:9).",
    },
  },
  {
    number: 7,
    title: { en: "The New Birth" },
    body: {
      en: "We believe that the change of heart in conversion is a real and definite work, making the believer a new creation in Christ (2 Corinthians 5:17; Galatians 2:20).",
    },
  },
  {
    number: 8,
    title: { en: "Daily Christian Living" },
    body: {
      en: "We believe that it is the will of God that we be sanctified daily and grow continually in faith and grace (Hebrews 6:1).",
    },
  },
  {
    number: 9,
    title: { en: "Baptism and the Lord's Supper" },
    body: {
      en: "We believe that baptism by immersion is an outward sign of an inward work, and that the Lord's Supper is to be observed with the bread and the fruit of the vine (Matthew 28:19; 1 Corinthians 11:24-25).",
    },
  },
  {
    number: 10,
    title: { en: "The Baptism with the Holy Spirit" },
    body: {
      en: "We believe that the baptism with the Holy Spirit is given to empower believers for service, as in the days of the early church (Acts 2:4).",
    },
  },
  {
    number: 11,
    title: { en: "The Spirit-Filled Life" },
    body: {
      en: "We believe that we are called to walk in the Spirit daily, in holiness and separation from sin (Ephesians 4:30-32).",
    },
  },
  {
    number: 12,
    title: { en: "The Gifts and Fruit of the Spirit" },
    body: {
      en: "We believe that the Holy Spirit gives gifts to the church, and that the fruit of the Spirit should be evident in every believer's life (1 Corinthians 12:1-11; Galatians 5:22).",
    },
  },
  {
    number: 13,
    title: { en: "Moderation" },
    body: {
      en: "We believe that the moderation of the believer should be known to all, avoiding the extremes of fanaticism on the one hand and cold formality on the other (Philippians 4:5).",
    },
  },
  {
    number: 14,
    title: { en: "Divine Healing" },
    body: {
      en: "We believe that divine healing is the power of Christ to heal the sick in answer to the prayer of faith (James 5:14-16).",
    },
  },
  {
    number: 15,
    title: { en: "The Second Coming of Christ" },
    body: {
      en: "We believe that the second coming of Christ is personal and imminent, and is the blessed hope of the church (1 Thessalonians 4:16-17).",
    },
  },
  {
    number: 16,
    title: { en: "Church Relationship" },
    body: {
      en: "We believe it is our duty to be joined with the visible Body of Christ and to gather faithfully with fellow believers (Acts 16:5; Hebrews 10:25).",
    },
  },
  {
    number: 17,
    title: { en: "Civil Government" },
    body: {
      en: "We believe that we are to honor and support those in civil authority, except in things opposed to the will of God (Romans 13:1-5).",
    },
  },
  {
    number: 18,
    title: { en: "The Final Judgement" },
    body: {
      en: "We believe that all will stand before the judgement seat of Christ to receive either eternal life or eternal death (2 Corinthians 5:10).",
    },
  },
  {
    number: 19,
    title: { en: "Heaven" },
    body: {
      en: "We believe that heaven is the eternal dwelling place of all who are born again (John 14:1-3; Revelation 7:15-17).",
    },
  },
  {
    number: 20,
    title: { en: "Hell" },
    body: {
      en: "We believe that hell is a place of eternal separation from God for those who reject Christ (Revelation 20:10, 15).",
    },
  },
  {
    number: 21,
    title: { en: "Evangelism" },
    body: {
      en: "We believe that winning the lost to Christ is the most important responsibility of the church (James 5:20).",
    },
  },
  {
    number: 22,
    title: { en: "Tithes and Offerings" },
    body: {
      en: "We believe that God's ordained way of supporting His work is through the tithes and freewill offerings of His people (Malachi 3:10; 2 Corinthians 9:7).",
    },
  },
];



