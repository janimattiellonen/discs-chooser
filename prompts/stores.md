# Stores

When a user has find himself some good discs, the next logical step is to figure out. 

We need a way to store information about different disc golf stores, initially only in Finland (both 100% web shops and stores that also have a physical store).

We need at least the following details (you are allowed to suggest more):
- store name
- store website address
- address
    - street address
    - zip code
    - city (e.g. Helsinki, Espoo, ...)
- contact information
    - email address
    - phonenumber



We need a database structure and migrations. Note that stores like Powergrip has multiple physical stores. The database steructure must support this.

Powergrip:
- Powergrip Turku
- Powergrip Helsinki
- Powergrip Tampere
...


I might also want to implement a way to suggest the user the closest store (using his location, if available). This is not required in the first phase but is good to know.


## Import stores


Initially I want to have the following two stores added to the database. Both store have at least 2 physical stores.

Analyze both pages and see how the store information can be accessed.

Create an internal memory on how these stores were imported successfully.


### Powergrip

- https://powergrip.fi

- has multiple pyhysical stores
- list of stores found on page https://powergrip.fi/myymalat


### Kiekkokingi

- https://kiekkokingi.fi
- has two physical stores
- list of stores found on page https://kiekkokingi.fi/pages/myymala



## Allow user to ask questions about stores

Allow user to ask questions about stores. A user may ask this in many different ways. Plan on how to catch these.

Present a plan on how to implement these.

### Results

When displaying stores, present them in a clean way. If possible, provide a google maps link to the store. Phone number should be displayed in a way that would allow the user to call the number by clicking on the number link. Similar logic for e-mail addresses.


