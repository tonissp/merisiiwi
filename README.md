# Wordle Lahja

## What is this clone of Wordle?

This is a fork of AnyLanguage-Wordle by @ilisaqativut, which was alreadyh a fork of a wordle clone by @hannahcode. Their README:s can be found below this section and further detail their contributions. Most of the credit for the code goes to them.

_Why does this fork exist_

This fork exists as a gift for the woman I love. She enjoys playing Wordle, and I decided to combine English and Finnish language dictionaries to create a single game which accepts words in both languages, and also has answers in both languages, along with some common vocabulary and inside joke words we share. The only reason this repo is public, is so that I could utilize GitHub pages, but if somebody wants a Wordle clone which specifically accepts these two languages (and has a few other differences) then this can be an easy place to start. Although I would feel awkward about people playing this game made with answers sometimes made specifically for a single person, feel free to fork the repo and change wordlist.ts (where the correct guesses are stored), if a Finnish/English fusion wordle with variable word lengths is of interest to you.

_Code changes_

The biggest change in this fork is the variable answer length and its implementation. The amount of letters which can be guessed at any given time is based on the amount of letters the correct guess of the day has. The UI of the application and the valid guesses change accordingly, and are not hardcoded as they were in the original Any-Language Wordle Clone. The way the keyboard layout is generated also differs from the original fork (keyboard.ts and Keyboard.tsx), and can now be modified in a more intuitive manner.

_Valid answers_

Currently validGuesses.ts only contains words in length between 3 and 8 letters. This is done in order to keep the file at a reasonable size, since for my personal purposes, this is sufficient. The list of words was gathered from (https://kotus.fi/sanakirjat/kielitoimiston-sanakirja/nykysuomen-sana-aineistot/nykysuomen-sanalista/) and (https://gist.github.com/deostroll/7693b6f3d48b44a89ee5f57bf750bd32). It was then processed and cut down to the desired range of 3 to 8 letter words using an LLM (ChatGPT). The accuracy of the word processing was not checked in depth, but on a surface level no obvious issues were found.

## Below this are the two previous README:s

## The original stuff from @ilisaqativut...

I've adapted this code to allow for simply adapting it to another language. The wordlist and orthography (writing system) here are for the Gitksan language, but this repository is meant to be adapted to other languages. I've also added a script for publishing on GitHub Pages.

_Summary of changes_

- Allow letters in the "orthography.ts" to be digraphs or multigraphs (letters that are more than one character)
- Allow more or less atempts than 6
- Allow the length of words to be more or less than 5
- Added a configuration file to define language-specific metadata
- Added functionality for free deployment to GitHub Pages
- Dynamically render the keyboard based on the defined orthography
- Use Unicode normalization by default
- Use BC Sans open source font to better render Indigenous language orthographies in BC, Canada. See the blog to change the font
- Complete localization/translateability of the interface using react-i18next

_To adapt for your language (the basics):_

1. Change the file in `src/constants/orthography.ts` to use your language's writing system.
2. Change the file in `src/constants/wordlist.ts` to use your language's words.
3. Change the file in `src/constants/validGuesses.ts` to include all valid guesses for your language.
4. Change the file in `src/constants/config.ts` to include meta data about your language. If your language needs words longer or shorter than 5, you can set that in this file and also set the number of tries.
5. Publish on GitHub Pages by changing the `homepage` key in `package.json` and running `npm run deploy` or just committing to the main branch (and a GitHub workflow will take care of the rest).

For more information, including how to localize the interface to your language, visit the blog article: https://blog.mothertongues.org/wordle/.

The interface is translated by default in English, Kiswahili, Mandarin and Spanish - other translations are very welcome! To add translations please submit a pull request with the following steps:

1. Add an appropriate localiztion file in `public/locales`
2. Update the other localization files in `public/locales` to include the additional langauge
3. Update the `CONFIG.availableLangs` variable in `src/constants/config.ts` to include your language.

Thanks to Carolyn O'Meara (https://github.com/ckomeara) for providing the Spanish translation.
Thanks to Haowen Jiang (https://github.com/howard-haowen) for providing the 中文 translation.
Thanks to Benson Muite (https://github.com/bkmgit) for providing the Kiswahili translation.

## The original stuff from @hannahcode...

- Go play the real Wordle [here](https://www.powerlanguage.co.uk/wordle/)
- Read the story behind it [here](https://www.nytimes.com/2022/01/03/technology/wordle-word-game-creator.html)
- Try a demo of this clone project [here](https://wordle.hannahmariepark.com)

_Inspiration:_
This game is an open source clone of the immensely popular online word guessing game Wordle. Like many others all over the world, I saw the signature pattern of green, yellow, and white squares popping up all over social media and the web and had to check it out. After a few days of play, I decided it would be great for my learning to try to rebuild Wordle in React!

_Design Decisions:_
I used a combination of React, Typescript, and Tailwind to build this Wordle Clone. When examining the original Wordle, I assumed the list might come from an external API or database, but after investigating in chrome dev tools I found that the list of words is simply stored in an array on the front end. I'm using the same list as the OG Wordle uses, but watch out for spoilers if you go find the file in this repo! The word match functionality is simple: the word array index increments each day from a fixed game epoch timestamp (only one puzzle per day!) roughly like so:

```
WORDS[Math.floor((NOW_IN_MS - GAME_EPOCH_IN_MS) / ONE_DAY_IN_MS)]
```

React enabled me to componentize the littlest parts of the game - keys and letter cells - and use them as the building blocks for the keyboard, word grid, and winning solution graphic. As for handling state, I used the built in useState and useEffect hooks to track guesses, whether the game is won, and to conditionally render popups.

In addition to other things, Typescript helped ensure type safety for the statuses of each guessed letter, which were used in many areas of the app and needed to be accurate for the game to work correctly.

I implemented Tailwind mostly because I wanted to learn how to use Tailwind CSS, but I also took advantage of [Tailwind UI](https://tailwindui.com/) with their [headless package](https://headlessui.dev/) to build the modals and notifications. This was such an easy way to build simple popups for how to play, winning the game, and invalid words.

_To Run Locally:_
Clone the repository and perform the following command line actions:

```bash
$ cd wordle
$ npm install
$ npm run start
```

_To build/run docker container:_

```bash
$ docker build -t notwordle .
$ docker run -d -p 3000:3000 notwordle
```

open http://localhost:3000 in browser.
