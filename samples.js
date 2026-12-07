/* =========================================================
   ALOUD — Categorized Demo Prompt Library
   ========================================================= */

const SAMPLE_LIBRARY = {
  notes: {
    label: "College Notes",
    items: [
      {
        id: "dns",
        title: "Computer Science: DNS Explained",
        raw: "The Domain Name System (DNS) translates human-readable domain names like example.com into machine-readable IP addresses. When you type a URL, your browser checks its local cache, then queries a recursive resolver, which walks the hierarchy from root servers to TLD servers and finally the authoritative nameserver to return the IP address.",
        scripts: {
          podcast:
            "Ever wondered how your browser knows where to go when you type a website name? That is the Domain Name System doing the heavy lifting behind the scenes. Computers do not remember names like example dot com—they only talk in numbered IP addresses. So the moment you hit enter, your browser checks its own memory first. If it comes up empty, it asks a recursive resolver to track down the address from root servers, to top-level domains, and finally to the authoritative server holding the exact answer.",
          revision:
            "Core concept: DNS translates human-readable domain names into machine-readable IP addresses. Lookup order: First, the browser checks its local cache. Second, it asks a recursive resolver. Third, the resolver queries the root server. Fourth, it moves to the TLD server, such as dot com. Fifth, it reaches the authoritative nameserver to get the final IP address. Key takeaway: DNS works like the internet's phonebook.",
          storyteller:
            "Every time you type a familiar website name into your browser, a quiet journey begins across the internet. Because machines speak only in numbers, the Domain Name System steps in as a gentle translator. Your browser glances first at its own memory. When the answer is missing, a recursive resolver sets off through a layered hierarchy until it reaches the authoritative server, bringing the page silently to your screen."
        }
      },
      {
        id: "deadlock",
        title: "Operating Systems: Deadlocks",
        raw: "A deadlock in an operating system occurs when two or more processes are blocked forever because each process holds a resource and waits for another resource held by a different process. Four necessary conditions must hold simultaneously for a deadlock: mutual exclusion, hold and wait, no preemption, and circular wait.",
        scripts: {
          podcast:
            "Imagine two friends trying to eat dinner, but one has the fork, the other has the knife, and neither will let go until they get the other piece. In operating systems, that exact gridlock is called a deadlock. Two processes freeze up because each is holding something the other needs. For this to happen, four rules have to line up at once: mutual exclusion, hold and wait, no preemption, and circular wait. Break just one of those four, and the freeze disappears.",
          revision:
            "Core concept: A deadlock is a permanent block where processes wait endlessly for resources held by each other. Four necessary Coffman conditions: One, mutual exclusion—only one process uses a resource at a time. Two, hold and wait—holding one resource while waiting for another. Three, no preemption—resources cannot be forcibly taken. Four, circular wait—a closed chain of waiting processes. Key takeaway: Prevent any single condition to prevent deadlock.",
          storyteller:
            "Inside a busy operating system, silence sometimes arrives not from rest, but from a standoff. One process clutches a resource while waiting patiently for another, unaware that its neighbour is doing the exact same thing. Bound together by mutual exclusion, hold and wait, no preemption, and circular wait, neither can move forward until the system steps in to break the circle."
        }
      },
      {
        id: "normalization",
        title: "DBMS: Data Normalization",
        raw: "Normalization is the process of organizing data in a relational database to reduce redundancy and improve data integrity. It divides large tables into smaller, related tables using normal forms: First Normal Form removes repeating groups, Second Normal Form removes partial dependencies, and Third Normal Form removes transitive dependencies.",
        scripts: {
          podcast:
            "If you have ever updated someone's phone number in one spreadsheet and forgotten to change it in three other places, you already know why database normalization exists. Instead of cramming everything into one giant messy table, normalization splits data into clean, linked tables. First Normal Form clears out repeating values, Second Normal Form removes partial dependencies, and Third Normal Form cuts out indirect chains. The result is less clutter and far fewer bugs.",
          revision:
            "Core concept: Normalization organizes relational tables to reduce redundancy and prevent update anomalies. Key levels: 1NF ensures atomic values with no repeating groups. 2NF requires 1NF and removes partial dependencies on composite keys. 3NF requires 2NF and removes transitive dependencies between non-key columns. Key takeaway: Every non-key attribute should depend on the key, the whole key, and nothing but the key.",
          storyteller:
            "A raw database often begins like an overcrowded desk, with the same facts scribbled across dozens of pages. Normalization brings quiet order to that chaos. Step by step through the First, Second, and Third Normal Forms, tangled tables are gently separated into focused, connected records—so every piece of information lives in one true home."
        }
      }
    ]
  },

  articles: {
    label: "Tech Articles",
    items: [
      {
        id: "voice_ai",
        title: "Voice-First AI Interfaces",
        raw: "Most AI tools still force users to stare at walls of generated text. Voice-first interfaces change the relationship completely: by rewriting dense information for the ear rather than the eye, users can absorb articles, study notes, and briefs while walking, commuting, or resting their eyes.",
        scripts: {
          podcast:
            "Let's be honest—most AI tools just give you more text to read on a screen you have already been staring at all day. That is why voice-first AI feels like such a breath of fresh air. Instead of dumping a wall of paragraphs in front of you, it reshapes the information specifically for listening. Suddenly, catching up on an article or reviewing notes happens on a walk or commute, giving your eyes a well-earned break.",
          revision:
            "Core concept: Voice-first AI shifts information consumption from reading screens to listening. Key points: Traditional AI outputs dense walls of text, increasing screen fatigue. Voice-first tools rewrite content for the ear with shorter phrasing and natural rhythm. This enables hands-free learning during commutes or rest. Key takeaway: Designing for the ear turns screen time into effortless mobile audio.",
          storyteller:
            "For years, artificial intelligence has spoken to us almost entirely through glowing walls of text, asking for more of our tired eyes. A voice-first interface offers a quieter alternative. By reshaping dense passages into natural spoken language, it frees our attention from the screen, letting ideas travel along on an evening walk or a quiet commute."
        }
      },
      {
        id: "local_first",
        title: "Why Local-First Apps Matter",
        raw: "Local-first software keeps your primary data directly on your device instead of locking it behind a remote server. Apps load instantly, work offline without spinning loaders, and give users real ownership over their notes and files while syncing quietly in the background when a connection returns.",
        scripts: {
          podcast:
            "Have you ever tried opening your own notes on a train only to stare at an endless loading spinner? That is the downside of cloud-only apps. Local-first software flips that model around. Your files live right on your device first, so everything opens instantly—even completely offline. When your signal comes back, it syncs quietly in the background. It feels faster, and your work actually stays yours.",
          revision:
            "Core concept: Local-first software stores primary user data on the local device rather than a remote server. Key benefits: Instant load times, full offline functionality, and true user data ownership. Background sync updates other devices once connectivity returns. Key takeaway: The device is the primary workspace, and the cloud is just the backup.",
          storyteller:
            "There is a quiet relief in opening a tool that does not ask permission from a distant server just to show you your own words. Local-first software keeps your work close at hand on your device, answering every tap without hesitation—whether you are deep underground on a metro or miles away from a signal."
        }
      },
      {
        id: "edge_compute",
        title: "Edge Computing in Everyday Life",
        raw: "Edge computing processes data close to where it is generated—such as on a phone, smartwatch, or local router—rather than sending every byte to a distant cloud data center. This slashes latency, saves bandwidth, and keeps sensitive personal data closer to the user.",
        scripts: {
          podcast:
            "Think about how fast your phone unlocks with your face or translates a menu offline. If every tiny request had to travel across the ocean to a giant data center and back, everything would feel sluggish. Edge computing solves this by doing the thinking right where the data is created—on your phone, watch, or router. It cuts down delay, saves mobile data, and keeps your private info closer to home.",
          revision:
            "Core concept: Edge computing processes data locally near its source instead of relying solely on centralized cloud servers. Main advantages: Lower latency for real-time tasks, reduced network bandwidth usage, and stronger privacy since sensitive data stays on-device. Key takeaway: Moving computation closer to the user makes smart devices faster and more reliable.",
          storyteller:
            "For a long time, every digital question had to travel miles through cables to a distant warehouse of servers before returning with an answer. Edge computing shortens that journey to a heartbeat. By letting the devices in our pockets and on our wrists think for themselves, technology responds at the speed of everyday life."
        }
      }
    ]
  },

  passages: {
    label: "Short Passages",
    items: [
      {
        id: "hostel_rain",
        title: "The Hostel Power Cut",
        raw: "Rain tapped steadily against the hostel window as the power flickered off across the block. Inside, a single desk lamp running on backup battery cast a warm circle over scattered notebooks, turning a stressful night before finals into a strangely peaceful quiet.",
        scripts: {
          podcast:
            "Picture this: it is the night before finals, rain is tapping steadily against the hostel window, and suddenly the power cuts out across the whole block. Normally, that is pure panic. Yet inside the room, one small desk lamp on backup battery throws a warm circle of light across the scattered notebooks. Somehow, all that exam stress melts away into a strangely peaceful quiet.",
          revision:
            "Scene summary: A sudden power cut during a rainy night before exams shifts the mood from stress to calm. Key details: Steady rain on the hostel window, a block-wide power outage, and a single battery-powered desk lamp illuminating scattered notebooks. Core theme: Quiet moments of focus can turn high-pressure nights into peaceful ones.",
          storyteller:
            "Rain tapped steadily against the hostel window as the power flickered and faded across the block. For a moment, the room fell into shadow. Then a single desk lamp, humming softly on its backup battery, cast a warm circle of light over the scattered notebooks. What had felt like a restless night before finals settled, all at once, into a strangely peaceful quiet."
        }
      },
      {
        id: "night_train",
        title: "The Late-Night Platform",
        raw: "At eleven-thirty, the station platform smelled of wet concrete and hot ginger tea. A distant announcement echoed under the tin roof while commuters pulled their jackets tighter, waiting for the yellow headlights of the last express to cut through the mist.",
        scripts: {
          podcast:
            "There is a very specific kind of calm you only find on a railway platform late at night. It is eleven-thirty, the air smells like wet concrete and fresh ginger tea, and a distant announcement echoes off the tin roof. Everyone pulls their jacket a little tighter, watching the dark tracks for those yellow headlights to finally break through the mist.",
          revision:
            "Scene summary: Commuters wait on a quiet, misty railway platform at eleven-thirty for the final express train. Sensory details: Smell of wet concrete and ginger tea, echoing announcement under a tin roof, and yellow headlights cutting through the mist. Mood: Anticipatory and atmospheric.",
          storyteller:
            "At eleven-thirty, the station platform smelled of wet concrete and hot ginger tea. A distant announcement echoed softly under the tin roof while commuters pulled their jackets tighter, watching the dark curve of the tracks for the yellow headlights of the last express to cut through the mist."
        }
      },
      {
        id: "morning_library",
        title: "Before the Library Opens",
        raw: "The campus library was still locked at seven-fifty, its glass doors reflecting the pale winter sun. Three students sat on the concrete steps with thermos flasks and highlighted notes, trading quiet guesses about which chapter would show up on the morning paper.",
        scripts: {
          podcast:
            "Anyone who has ever pulled an early morning before an exam knows this scene by heart. It is seven-fifty, the library doors are still locked, and the pale winter sun is just hitting the glass. On the concrete steps outside, three students sit with thermos flasks and dog-eared notes, quietly guessing which chapter is about to surprise them on the paper.",
          revision:
            "Scene summary: Three students wait outside a locked campus library at seven-fifty on a winter morning before an exam. Key elements: Glass doors reflecting pale sun, thermos flasks, highlighted notes, and quiet discussion of likely exam chapters.",
          storyteller:
            "The campus library was still locked at seven-fifty, its tall glass doors catching the pale winter sun. Three students sat along the concrete steps with warm thermos flasks and highlighted notes, trading quiet guesses about which chapter would find its way onto the morning paper."
        }
      },
      {
        id: "monsoon_walk",
        title: "After the First Monsoon",
        raw: "Once the downpour slowed to a drizzle, the street lamps reflected like ribbons of gold across the flooded lane. Paper boats spun near the curb, and the heavy summer heat finally gave way to a cool breeze carrying the scent of wet earth.",
        scripts: {
          podcast:
            "Nothing resets a city quite like the first real monsoon shower. The moment the heavy rain slows to a drizzle, street lamps stretch into ribbons of gold across the wet lane. Paper boats spin near the curb, and that stubborn summer heat finally gives in to a cool breeze and the unmistakable smell of wet earth.",
          revision:
            "Scene summary: A street transforms after the first monsoon downpour slows to a drizzle. Imagery: Golden street-lamp reflections on flooded lanes, paper boats near the curb, and a cool breeze replacing summer heat with the scent of wet earth.",
          storyteller:
            "Once the downpour slowed to a gentle drizzle, the street lamps stretched like ribbons of gold across the flooded lane. Paper boats spun quietly near the curb, and the heavy summer heat finally surrendered to a cool breeze carrying the scent of wet earth."
        }
      }
    ]
  }
};
