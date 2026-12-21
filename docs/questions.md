# Questions about findit's future

These questions come from the voice call on 20 December 2026. Answer them in any order, either here under **Answer** or by
telling Claude. Start with the five marked ★, because they change the most.

"My lean" is Claude's suggestion and has not been agreed. Once a question is answered, move the decision into
`CLAUDE.md` and delete the question from this file.

## What Claude heard on the call (please correct it)

A speech recognizer wrote down the call, so these points are how Claude understood it. Nothing here has been checked.

- findit must not be a gimmick. Anyone can make an app with AI now, so this one has to mean something, and people should
  come back with a smile.
- It has to pay for itself, because running it costs money. Better features give people more value, and that value
  keeps findit going.
- **Guides for a friend.** A friend is going to Kochi and you aren't there, so you make them a guide to places. It is not
  a plain itinerary: it is shaped by the person who made it, in findit's own way. The maker chooses whether it is
  private (for one friend) or public.
- **Creators' maps.** An influencer with a public profile makes a map of the places they endorse. They can see how many
  people looked at it and roughly how many sales it brought. This is one use case of many.
- **Global must not feel cluttered**, or like "a bunch of nonsense", as more people add to it. One idea: a separate map
  for deals in an area.
- You are happy with the map's idea. Only design changes are left there.

## Asked on the call

**★ 1. Who are your first 100 people, and where?**
Kochi seems obvious. But which group: people who just moved for jobs at Infopark and Kakkanad, students in hostels, or
the people at TinkerSpace? The first group decides what is on the map on day one. Newcomers need survival finds, and
creators need an audience.
**Answer:**

**2. Why would someone share a find?**
A newcomer has nothing to share yet. The people who know a city well are locals, so what does a local get from it?
Today they get credit and titles. Is that enough?
**Answer:**

**3. What happens when someone posts a fake or wrong place?** (This is also open in `CLAUDE.md`.)
My lean: anyone can tap "not here any more" or "price changed". After a few of those, the pin fades until someone
confirms it again. The first finder keeps their credit.
**Answer:**

**4. How much can you spend each month before it hurts?**
Today findit runs on the AWS free plan, Neon's free tier and OpenFreeMap's free map tiles. The AWS free plan ends after
six months or when its credits run out, whichever comes first, so check the date in your AWS account. Photos, and later
videos, will cost the most.
**Answer:**

**5. Are guides private or public?**
Answered on the call: both, and the maker chooses.

**6. Creators: how would we know a sale really happened?**
findit already counts the views of each place every day, and the shop owner screen shows them. Counting views is easy.
Counting visits and sales is hard:
- A code the shop takes at the counter ("FINDIT-ANU"). It is honest, but the shop has to take part.
- The phone notices that you arrived. But on 17 December findit stopped saving where people walk, and this would bring it
  back.
- An "I went" button. It is easy, but people forget to press it, or press it without going.

My lean: codes. Only show numbers that were counted honestly.
**Answer:**

**7. Start with a few creators in one city before building a dashboard?**
My lean: yes. Three to five Kochi creators, with a simple stats screen. Build the full dashboard once you know what they
actually look at.
**Answer:**

## Guides

**★ 8. What does a findit guide have that a Google Maps list doesn't?**
Google Maps already lets anyone make a list of places and share it. If a findit guide is only that, people will use
Google. Some ideas: your own photo of each place; the price and the reason to go ("₹60 meals, ₹10 more adds half a
chicken biryani"); an order ("morning TinkerSpace, lunch at the hotel near work"); a voice note; your memories at that
spot. What is the one thing that makes a guide feel like it came from you?
**Answer:**

**9. Does the friend need findit installed to open a guide?**
A link that opens in the browser reaches more people, and the web app already exists. Requiring the app gets more
installs. My lean: it opens in the browser, with "open in findit" for walking directions and to keep the guide.
**Answer:**

**10. Can a guide include My map memories?** ("This is where we had our first coffee.")
Principle 7 says nothing leaves My map unless its owner does it on purpose. Adding a memory to a guide could be that
on-purpose act. Or memories could stay out of guides entirely.
**Answer:**

**11. Can a guide include places that aren't on Global,** such as a spot you only want your friend to know?
**Answer:**

**12. What does the friend do with a guide?**
Do they just read it, tick off places, add their own photo, or say "closed now"? Does the maker see "Rahul went to
Johnny's"? That would be nice, but it tells someone where the friend went, so the friend would have to agree first.
**Answer:**

**13. Is a guide the same thing as the hunts and routes planned for later?** (Treasure hunts, or a marathon from one place
to another.) If it is, we build it once.
**Answer:**

**14. When Kochi has 300 public guides, which come first?** This is the clutter problem again, this time for guides.
**Answer:**

## Creators and businesses

**★ 15. Can money buy a place on Global?**
Principle 6: a ₹60 lunch counter gets the same card as a shop that pays. If a creator's paid endorsement shows on Global,
it sits next to the honest finds. My lean: paid places live on the creator's own map and in their guides, always
marked "paid". Global stays unpaid, except for shop offers, which are marked as offers.
**Answer:**

**16. Who pays, and for what?**
The creator could pay for stats, a brand for a promotion, or a shop for an offer on the map. Or findit could take a
share of each sale. Apple's rule 3.1.3(g) (in `CLAUDE.md`) says promotions shown inside findit must be bought through
Apple's in-app purchase on iPhone, and Apple takes a cut. We would need to check whether shops and creators can pay on
findit's website instead.
**Answer:**

**17. Should paid posts be marked automatically?**
India's advertising rules (ASCI) ask influencers to mark paid endorsements. My lean: when a creator marks a place as
paid, findit labels it every time and never hides the label.
**Answer:**

**18. Can a shop claim its own place,** fix its hours and post offers? The shop owner screen exists, but only with
sample data. Who checks that the person is really the owner?
**Answer:**

## Keeping Global uncluttered

**★ 19. Is the sentence enough, or do you want a separate deals map?**
On 17 December you decided the map carries one sentence, "2 offers and 4 new things near you". Tapping "2 offers" shows
only the offers, nearest first, so that is already a deals-only view. A separate map would be somewhere you go
instead, such as its own tab. Is the sentence what you meant, or something more?
**Answer:**

**20. When 200 people have pinned food in Edappally, which pins show?**
It could be the nearest, the newest, the ones most often confirmed "still good", the ones from people you know, or the
ones you haven't seen yet. My lean: show only a few at a time, show more as you zoom in, and rank confirmed pins above
new ones.
**Answer:**

**21. Five people pin Johnny's Thrift Store. Is that one pin or five?**
My lean: one place. The first finder gets the credit, and everyone else's photos and prices are added to it.
**Answer:**

**22. Should finds fade?** Deals end and prices go up. Should a find nobody has touched for six months look older, or
disappear?
**Answer:**

## My map and privacy

**23. How does someone allow a person to see their memories?** This is your plan. It is also open in `CLAUDE.md`.
**Answer:**

**24. When someone deletes their account, what happens to memories they shared?**
My lean: they disappear for everyone straight away. Before deleting, the person can download them all.
**Answer:**

**25. Three friends go on a trip. Whose memory is it?** Can a memory have more than one owner, or does each person keep
their own copy?
**Answer:**

**★ 26. Should findit itself be able to open private photos?**
The answer changes how the whole feature is built.
- **Even findit can't open them.** This is the strongest privacy. But findit can't look at a photo when someone reports
  it, and Apple expects apps to filter what people upload.
- **findit can open them, under strict rules.** findit can handle reports, but people have to trust you.

`CLAUDE.md` suggests a middle way: a memory only you can see can hold anything legal, and when you share one, the phone
checks it for nudity before it is sent.
**Answer:**

**27. Would people pay to keep their memories safe?**
Storing photos and videos is the main cost. For example, a number of memories could be free, with a small yearly fee
for more. That fits "security is the feature" better than ads do.
**Answer:**

**28. How long can a video be?** A minute of phone video is often 100 MB or more, and memories are kept for life.
**Answer:**

## Technical choices

**29. Where do photos live once real people use findit?**
Today they sit on the server's own disk (`backend/uploads/`). If the server is replaced, or its disk fills up, they are
lost or stuck there. Move them to file storage such as Amazon S3 in Sydney before launch? Memories need separate private
storage anyway.
**Answer:**

**30. Is OpenFreeMap good enough for the map?** It is free and runs on donations, with no promise that it stays up. Is
that fine for launch, and what is the backup?
**Answer:**

**31. Drop the phone number, or use it?** Sign-up requires one, but nothing uses it yet, and Apple (rule 5.1.1(v)) says
not to ask for details the app doesn't need. You could use it for signing in with a code, but each SMS costs money.
**Answer:**

**32. Do offline memories come in the first version of My map or later?** (Saved on the phone without a network,
uploaded later.)
**Answer:**

**33. Which languages first?** English only, or also Malayalam, Hindi or Tamil? Many newcomers to Kochi come from other
states.
**Answer:**

## Risks

**34. How do we keep people safe, not just places?**
A creator's public map shows where they go often. "A room for rent" can be a scam. Someone could pin another person's
house. My lean: never show where a person is right now. Homes and rooms show the area, not the exact spot (`hide_exact`
already exists for this).
**Answer:**

**35. Should wildlife pins hide the exact spot,** for nesting birds or rare animals? Who decides?
**Answer:**

**36. India's data protection law (the DPDP Act).**
Its rules came out in November 2025, and most duties apply from 2027. Locations and photos count as personal data, so
findit will need consent, deletion and a named contact person. Ask the lawyer about this together with the intimate
images question.
**Answer:**

**37. Who answers reports at night?** The two-hour rule for intimate images needs someone, or something, awake to act.
**Answer:**

**38. Can people upload photos they didn't take?** Principle 1 says real photos. Should findit only accept photos taken
in the app, or also old photos from the gallery? Memories need old photos, but a copied Instagram photo is someone
else's.
**Answer:**
