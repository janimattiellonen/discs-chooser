# Disc data

## Manufactures

- Axiom Discs
- Clash Discs
- Discmania
- Discraft
- Dynamic Discs
- EV-7
- Gateway Disc Sports
- Infinite Discs
- Innova Disc Golf
- Kastaplast
- Latitude 64°
- Mint Discs
- MVP Disc Sports
- Prodigy Disc
- RPM Discs
- Streamline Discs
- Thought Space Athletics
- Viking Discs
- Westside Discs
- Wild Discs

## Renames

Use the following shortened names:
- Gateway Disc Sports -> Gateway
- Prodigy Disc -> Prodigy
- Innova Disc Golf -> Innova
- MVP Disc Sports -> MVP


## Data source

I have gathered some manucatured data in data/discs. Each json file contains discs and plastics for each manufacturer. This can be used as an initial source, when inserting disc and manufacturer data into the database.

## Importing disc data to database

Create a separate script that generates SQL queries from the data in `data/discs` directory.

Create another seeder script that:
- uses the script above to generate queries
- executes the queries

## Flight numbers and disc types

Flight numbers and disc types are missing. We need those. We have discs names so it should not be too difficult to browse the web for flight numbers and disc types. The current data does not support those data, so we need to modify the data a bit.

I suggest "discNames" becomes "discs" (array) and each item is an object instead of just the disc name:
{
    name: "FD",
    type: "Fairway driver",
    speed: 7,
    glide: 6,
    turn: 0,
    fade: 1
}

Update the json files with new structuredm types and flight numbers.  Report those data that you were unable to find. I'll see if I can help you find the missing. When I determine json files are properly updated, you can reset the database and re-run the import script.



## Missing data

### Innova

https://www.innovadiscs.com/disc-golf-discs/


Innova's discs are listed under disc types in <table> elements.

Each disc html looks like:

```
<span><a href="https://www.innovadiscs.com/disc/firestorm/">Firestorm</a></span>
```

```
<span><a href="https://www.innovadiscs.com/disc/mamba/">Mamba</a></span>
```


Navigating to the link for each disc, you can find an html element with classname "flra-box". Within this div, you can find elements with classnames:
- rating-speed
- rating-glide
- rating-turn
- rating-fade

Each of these has span with classname "flight-ratings" which is the flight number we are after.

For example in url `https://www.innovadiscs.com/disc/mamba/` we can find the following values:
- rating-speed
    <span class="flight-ratings">11</span>
- rating-glide
    <span class="flight-ratings">6</span>
- rating-turn
    <span class="flight-ratings">-5</span>
- rating-fade
    <span class="flight-ratings">1</span>


For innova discs with missing flight numbers in the json file, use the instructions above to fetch flight numbers for the missing data. At least create an internal project wise memory which helps you if this is needed again.


### Discmania

https://europe.discmania.net/

Each disc can apparently be found directly on that page.

The discs are grouped by the type. Parent element can look like:

```
<li class="nav__sub__item nav__sub__item--sub ...>
```

which itself contains an <a> element like:

```
<a href="/collections/fairway-drivers" class="nav__sub__link js-header-sub-t-a">Fairway Drivers</a>
```

which gives the disc type (in this case: "Fairway drivers").

Inside each of these, you can find:

```
<ul class="nav__sub-t__items o-list-bare">
```

which contain multiple <li> elements like:

```
<li class="nav__sub-t__item">
    <a href="/collections/magician" class="nav__sub-t__link">Magician - 6 | 4 | 0 | 2</a>
</li>
```

The <a> element contains the data we want: the disc name and flight numbers. In the example above:
- disc name: Magician
- flight numbers: 
    - speed: 6
    - glide: 4
    - turn: 0
    - fade: 2

As with Innova discs, use these instructions to fetch missing data for Discmania discs. Also create an internal memory file. 


### Latitude 64

https://latitude64.com/collections/distance-drivers
https://latitude64.com/collections/fairway-drivers
https://latitude64.com/collections/midrange
https://latitude64.com/collections/putt-approach
    - site mentions putt & approach but consider all discs as putters

Each type has its own page, with similar structure.

Example of one disc from page https://latitude64.com/collections/distance-drivers:
```
<div class="trek-stats">
<div class="t-stat-stacked" style="border-bottom:1px solid #e2e2e2;margin-bottom:8px;padding-bottom:10px"><span style="display:flex;align-items:center;gap:6px"><span style="background-color:#0077C8;min-width:10px;height:10px;display:inline-block;border-radius:2px"></span>ARM SPEED</span><span style="font-weight:700;font-size:13px;color:#101014">Amateur (50-100m)</span></div>
                
<div class="t-stat"><span>Speed</span><span>11</span></div><div class="t-stat"><span>Glide</span><span>6</span></div><div class="t-stat"><span>Turn</span><span>-1</span></div><div class="t-stat"><span>Fade</span><span>2</span></div>
            </div>
```

Disc name can be found inside a div with classname "trek-card-header" and a <h3> with classname "trek-title"

Fight numbers can be found inside a <div> with classname "trek-stats". It contains multiple <span> with classname "t-stat":

Flight numbers for Grand Grace:
- speed: 11
- glide: 6
- turn: -1
- fade: 2


### Clash Discs

https://www.clashdiscs.com/products

The page contains seemingly all discs, titled and grouped by disc type.

Each disc is a link to the disc in question.

Flight numbers can be found in a <p> with classname "sqsrte-large preFade fadeIn". Example content:

<p style="text-align: center; white-space: pre-wrap; transition-timing-function: ease; transition-duration: 0.6s; transition-delay: 0.376744s;" class="sqsrte-large preFade fadeIn"><strong>Speed:</strong> 3   <strong>Glide:</strong> 3   <strong>Turn:</strong> 0   <strong>Fade:</strong> 1</p>

Each flight numebr is wrapped inside a <strong>.

Example (fade): <strong>Fade:</strong> 1</p>



### Kastaplast

https://www.kastaplast.com/collections/distance-driver
https://www.kastaplast.com/collections/fairway-driver
https://www.kastaplast.com/collections/midrange-driver
https://www.kastaplast.com/collections/approach
https://www.kastaplast.com/collections/putt-approach

Kastaplast has a specic type "Approach".

Each of these pages are paginated so to find all discs, you might need to use the paginate component.
Each pagination link has a classname "pagination__item"

Each disc on the pages are links to the disc itself.

When visiting a speficif disc (for example https://www.kastaplast.com/products/k1-reko):

Relevant information can be found in a <section> with classname "product__info-container". It contains the disc name and flight numbers.

Name: <div lass="product__title"> <h1>K1 Reko</h1>
(Note, in this case the plastic is mentioned in the name [K1 is the plastic])

Example flight number element (speed):
<div class="tulip"> 3<span class="tooltiptext">Speed</span></div>


### Prodigy

https://prodigydisc.com/collections/approach-discs
https://prodigydisc.com/collections/putt-approach-discs
https://prodigydisc.com/collections/distance-drivers
https://prodigydisc.com/collections/hybrid-drivers
https://prodigydisc.com/collections/fairway-drivers
https://prodigydisc.com/collections/midrange-discs

Each type has its own page. Each page has a paginator component that you might have to use.


Disc information:

div.card__container
    a.card
        h3.card__title
            - contains for example "Prodigy F9 750 Ultra Soft Plastic 2026 April Fools Stamp" where you haver to deduct the disc name. In this case it is "F9". "750" stands for plastics.
        div.disc-stats
            - flight numbers
                Example (glide): 
                <div class="stat-block" title="Glide">
                    <div class="stat-number">6</div>
                </div>

Paginator:

div.wt-pagination-wrapper



### Westside discs

https://westsidediscs.com/collections/distance-drivers
https://westsidediscs.com/collections/fairway-drivers
https://westsidediscs.com/collections/midrange
https://westsidediscs.com/collections/putt-approach


Basically similar concept. Has paginator 


## Remaining manufacturers

https://mvpdiscsports.com/
https://axiomdiscs.com/
https://www.dynamicdiscs.com/

Try to fill in missing/invalid discs for the three manufacturers above. Inspect page structure and see, how you can obtain the following data:
- disc name
- disc type
- speed
- glide
- turn
- fade

Create memory for each manufacturer. COnsider the three sites mentioned above as source of truth as they represent the manufacturers.
