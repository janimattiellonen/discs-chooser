# Disc chooser

## Project description

A web app that allows the user to select discs that suits his:
- skill
- manucaturer preference
- type choices (putter, midranges, drivers)
- etc

The web app allows the user to write a prompt in english or finnish to explain his wishes. 

Examples: 
- "I need a new midrange that is suitable for more advanced players and does not flip in headwind".
- "I want a slow draiver suitable for beginner. Preferrable a disc from Innova or Discmania. Only premium plastics."

The web app would then use a suitable LLM model to process the request and respond with suggested discs.

The initial UI presents the user a simple text area along with a title and brief instructions. The text area contains an example question.

The user may opt to use more filters if he chooses. 

After the user has submitted a question, the result page may have certain filters selected (for example if the user mentions specific manufacturers, the mentioned manufactures would then be selected).

Disc information (specs) will mostly come from an own database, which will be populated with relevant discs.

## Initial project tech

- React Router 7
- React 19
- Typescript
- Lint
- Typecheck
- Prettier
- port 5111

## Initial project setup

Create project in /Users/janimattiellonen/Documents/Development/disc-chooser

First target is to have a working initail setup with Lint and typecheck passing and the code formatted with Prettier and the app runnin on port 5111.

# Stylex

Install and configure Stylex. 