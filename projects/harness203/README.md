# Harness203

<img src="banner.svg" width="100%" alt="Harness203">

**By Mathew Mathew** · [Website](https://harness203.dev/) · [GitHub](https://github.com/mathaix/harness203)

An open-source browser AI assistant. Built as a Chrome Extension. Ask, Discover, Compare.

## What it does
Harness203 reads the page you're on and answers in a side panel, using a model you connect yourself. Four things I've used it for:

- **Summarize reviews.** On an Amazon kettle page I asked for the negative reviews. It opened the critical reviews and grouped the complaints: mostly the lid button and how long the kettle lasts.
- **Find creators.** On a local bakery's site I ran `/find-creators` to find food creators who could help people discover it. It returned five leads with links to the posts behind each one, and marked the ones it couldn't confirm as unverified.
- **Compare Airbnb stays.** With two Palm Springs listings open in separate tabs, it compared total price, bedrooms, pool, cancellation and reviews. One stay was $322 less for the same three nights.
- **Find a creator's best posts.** On Peter Yang's LinkedIn I asked which post got the most reactions. It scrolled his feed, collected 80 posts with reaction counts and links, and exported a CSV.

**Watch** (select a picture to play the video):

<a href="https://drive.google.com/file/d/1NxQz2nSpdNsY2ObpzQJ2fQDpyriNMCp7/view"><img src="demo-three-examples.jpg" width="49%" alt="Play the 58-second video: reviews, creators and Airbnb stays."></a>
<a href="https://drive.google.com/file/d/1eDnqXd7hw3DkBHw3ezp5YFbmoNubXDX7/view"><img src="demo-linkedin-posts.jpg" width="49%" alt="Play the 38-second video: 80 LinkedIn posts from Peter Yang."></a>

[Reviews, creators and Airbnb stays (58s)](https://drive.google.com/file/d/1NxQz2nSpdNsY2ObpzQJ2fQDpyriNMCp7/view) · [80 LinkedIn posts from Peter Yang (38s)](https://drive.google.com/file/d/1eDnqXd7hw3DkBHw3ezp5YFbmoNubXDX7/view)

## How it's built
- **Claude:** Claude Code, Agent Skills, MCP connectors. Claude Opus ran the demos.
- **Also uses:** Pi Agent Core, Chrome Manifest V3, Firecrawl and Tavily for creator search.

## Try it
Install from source using the steps in the [repo](https://github.com/mathaix/harness203#getting-started), connect a model, and open the side panel on any page. For creator search, connect Firecrawl or Tavily and follow the [find-creators walkthrough](https://github.com/mathaix/harness203/blob/main/docs/workflows/find-creators.md).

Scan to open the Harness203 repo:

<a href="https://github.com/mathaix/harness203"><img src="qr-harness203-repo.png" width="180" alt="QR code for github.com/mathaix/harness203"></a>

## Type
app
