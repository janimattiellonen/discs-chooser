# Plastics skill

I want to build a knowledge base containing information about: 

- disc golf plastics:
    - pros and cons
    - when a certain plastic is recommended / not recommended
- discs
    - what kind of disc is suitable for beginners, headwind, putting, etc

I will gather a list of web sites that contain the information but that needs to be curated into a useable package for Claude to use.

I was initially thinking about making these into Claude skills. What do you think?

When a user asks the system "I like Innova discs. Suggest a couple of slow discs suitable for beginners. I prefer premium plastics", the system would then use the skills for creating a system prompt that will be submitted to the LLM in use. Might not be Claude.


Let's use my example question "I like Innova discs. Suggest a couple of slow discs suitable for beginners. I prefer premium plastics".

The LLM must first process the question to be able to pick up relevant information. I guess the system prompt would contain instructions for detecting words like "beginner", "plastics", manufacturer names etc. How do we concreately create a "auery function" that fetches slow discs from the database for the given manufacturer? How do we define what a slow disc is?