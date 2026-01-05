// 1. fetcher logic
async function fetcher(word) {
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

        if (!response.ok) {
            throw new Error(`Word not found: ${word}`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        const results = document.getElementById("results-container");
        results.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
        console.error(error);
        return null;
    }
}

// 2. display logic
function displayResults(data) {
    const results = document.getElementById("results-container");
    results.innerHTML = "";

    if (!data || !data.length) {
        results.innerHTML = "<p style='color:red;'>No results found.</p>";
        return;
    }

    const entry = data[0];

    // pronunciation
    const pronunciation = entry.phonetics
        .map(p => p.text)
        .filter(Boolean);

    if (pronunciation.length) {
        const pronounce = document.createElement("p");
        pronounce.innerHTML = `<strong>Pronunciation:</strong> ${pronunciation.join(", ")}`;
        results.appendChild(pronounce);
    }

    // audio
    const audioUrl = entry.phonetics
        .map(p => p.audio)
        .filter(Boolean);

    if (audioUrl.length) {
        const audio = document.createElement("audio");
        audio.src = audioUrl[0];

        const playButton = document.createElement("button");
        playButton.textContent = "Play audio";

        playButton.addEventListener("click", () => audio.play());
        results.appendChild(playButton);
    }

    // meanings
    entry.meanings.forEach(meaning => {
        const h3 = document.createElement("h3");
        h3.textContent = meaning.partOfSpeech;
        results.appendChild(h3);

        meaning.definitions.forEach(def => {
            const p = document.createElement("p");
            p.textContent = def.definition;
            results.appendChild(p);

            if (def.synonyms?.length) {
                const syn = document.createElement("p");
                syn.textContent = `Synonyms: ${def.synonyms.join(", ")}`;
                results.appendChild(syn);
            }
        });

        if (meaning.synonyms?.length) {
            const syn = document.createElement("p");
            syn.innerHTML = `<strong>Other synonyms:</strong> ${meaning.synonyms.join(", ")}`;
            results.appendChild(syn);
        }
    });
}

// 3. event listener
document.addEventListener("DOMContentLoaded", () => {
    document
        .getElementById("search-form")
        .addEventListener("submit", async (event) => {
            event.preventDefault();

            const input = document.getElementById("search-query");
            const word = input.value.trim();

            if (!word) {
                const results = document.getElementById("results-container");
                results.innerHTML = "<p style='color:red;'>Please enter a word to search.</p>";
                return;
            }

            const data = await fetcher(word);
            if (data) displayResults(data);
        });
});

