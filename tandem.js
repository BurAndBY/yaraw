(function() {
    "use strict";

    const TANDEM_API_BASE = "https://api.mcsrtandem.com";
    const SKIN_RENDER_BASE = "https://render.crafty.gg/3d/bust/";
    const DEFAULT_MATCH_COUNT = 20;
    const MAX_MATCH_COUNT = 100;
    const PARROTS = [
        "gifs/BlueParrotDancing.gif",
        "gifs/CyanParrotDancing.gif",
        "gifs/GreyParrotDancing.gif",
        "gifs/RedParrotDancing.gif"
    ];

    const RANK_TIERS = [
        { min: 2000, name: "Wither", icon: "wither", isWither: true },
        { min: 1800, name: "Undying", icon: "undying" },
        { min: 1700, name: "Crystal III", icon: "crystal3" },
        { min: 1600, name: "Crystal II", icon: "crystal2" },
        { min: 1500, name: "Crystal I", icon: "crystal1" },
        { min: 1400, name: "Spectral III", icon: "spectral3" },
        { min: 1300, name: "Spectral II", icon: "spectral2" },
        { min: 1200, name: "Spectral I", icon: "spectral1" },
        { min: 1100, name: "Magma III", icon: "magma3" },
        { min: 1000, name: "Magma II", icon: "magma2" },
        { min: 900, name: "Magma I", icon: "magma1" },
        { min: 800, name: "Prismarine III", icon: "prismarine3" },
        { min: 700, name: "Prismarine II", icon: "prismarine2" },
        { min: 600, name: "Prismarine I", icon: "prismarine1" },
        { min: 500, name: "Clay III", icon: "clay3" },
        { min: 400, name: "Clay II", icon: "clay2" },
        { min: 300, name: "Clay I", icon: "clay1" },
        { min: 200, name: "Flint III", icon: "flint3" },
        { min: 100, name: "Flint II", icon: "flint2" },
        { min: 0, name: "Flint I", icon: "flint1" }
    ];

    const SEED_LABELS = {
        buried_treasure: "Buried Treasure",
        village: "Village",
        shipwreck: "Shipwreck",
        desert_temple: "Desert Temple",
        ruined_portal: "Ruined Portal"
    };

    const BASTION_LABELS = {
        bridge: "Bridge",
        housing: "Housing",
        stables: "Stables",
        treasure: "Treasure"
    };

    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get("view") !== "tandem") return;

    // Elements
    const pageTitle = document.getElementById("pageTitle");
    const playerModel = document.getElementById("tandemPlayerModel");
    const playerNameInput = document.getElementById("tandemPlayerName");
    const playerNameContainer = document.getElementById("tandemPlayerNameContainer");
    const playerInfoContainer = document.getElementById("tandemPlayerInfoContainer");
    const nameplateLoading = document.getElementById("tandemNameplateLoading");
    const nameplateParrot = document.getElementById("tandemNameplateParrot");

    const pbLabel = document.getElementById("tandemPbLabel");
    const winRateLabel = document.getElementById("tandemWinRateLabel");
    const rankIcon = document.getElementById("tandemRankIcon");
    const eloText = document.getElementById("tandemEloText");
    const bestDuoLabel = document.getElementById("tandemBestDuoLabel");
    const bestDuoBtn = document.getElementById("tandemBestDuoBtn");

    const configUI = document.getElementById("tandemConfigUI");
    const typeButtons = Array.from(document.querySelectorAll("[data-tandem-type]"));
    const roleButtons = Array.from(document.querySelectorAll("[data-tandem-role]"));
    const allCountEl = document.getElementById("tandemAllCount");
    const leadCountEl = document.getElementById("tandemLeadCount");
    const wingCountEl = document.getElementById("tandemWingCount");
    const matchCountSlider = document.getElementById("tandemMatchCountSlider");
    const matchCountInput = document.getElementById("tandemMatchCount");

    const loadingText = document.getElementById("tandemLoadingText");
    const loadingParrot = document.getElementById("tandemLoadingParrot");
    const dataWrap = document.getElementById("tandemDataWrap");

    const filteredCountEl = document.getElementById("tandemFilteredCount");
    const recordLabelEl = document.getElementById("tandemRecordLabel");
    const filteredRecordEl = document.getElementById("tandemFilteredRecord");
    const filteredCompletionsEl = document.getElementById("tandemFilteredCompletions");
    const filteredTimesEl = document.getElementById("tandemFilteredTimes");

    const splitEls = {
        overworld: document.getElementById("tandem_overworldSplit"),
        nether: document.getElementById("tandem_netherSplit"),
        bastion: document.getElementById("tandem_bastionSplit"),
        fortress: document.getElementById("tandem_fortressSplit"),
        blind: document.getElementById("tandem_blindSplit"),
        stronghold: document.getElementById("tandem_strongholdSplit"),
        end: document.getElementById("tandem_endSplit"),
        completion: document.getElementById("tandem_completionSplits")
    };

    const timestampEls = {
        enter_nether: document.getElementById("tandem_netherTimestamp"),
        enter_bastion: document.getElementById("tandem_bastionTimestamp"),
        enter_fortress: document.getElementById("tandem_fortressTimestamp"),
        blind: document.getElementById("tandem_blindTimestamp"),
        enter_stronghold: document.getElementById("tandem_strongholdTimestamp"),
        enter_end: document.getElementById("tandem_endTimestamp"),
        avgCompletion: document.getElementById("tandem_avgCompletion")
    };

    const overworldEls = {
        buried_treasure: document.getElementById("tandem_bt"),
        village: document.getElementById("tandem_village"),
        shipwreck: document.getElementById("tandem_shipwreck"),
        desert_temple: document.getElementById("tandem_dt"),
        ruined_portal: document.getElementById("tandem_rp")
    };

    const bastionEls = {
        bridge: document.getElementById("tandem_bridge"),
        housing: document.getElementById("tandem_housing"),
        stables: document.getElementById("tandem_stables"),
        treasure: document.getElementById("tandem_treasure")
    };

    const matchesMetaEl = document.getElementById("tandemMatchesMeta");
    const matchesBodyEl = document.getElementById("tandemMatchesBody");

    // State
    let currentIgn = "";
    let currentUser = null;
    let fetchedMatches = [];
    let matchType = parseMatchType(currentUrl.searchParams.get("type"));
    let roleFilter = parseRoleFilter(currentUrl.searchParams.get("role"));
    let matchCount = parseMatchCount(currentUrl.searchParams.get("count"));
    let previousMatchCount = matchCount;
    let requestSerial = 0;

    // Initialize controls
    syncTypeButtons();
    syncRoleButtons();
    matchCountSlider.value = String(matchCount);
    matchCountInput.value = String(matchCount);
    matchCountInput.placeholder = String(matchCount);

    bindEvents();

    const initialPlayer = (currentUrl.searchParams.get("player") || "").trim();
    if (initialPlayer) {
        loadPlayer(initialPlayer);
    }

    function bindEvents() {
        playerNameInput.addEventListener("blur", function() {
            const text = playerNameInput.value.trim();
            if (!text || text.toLowerCase() === currentIgn.toLowerCase()) {
                playerNameInput.value = "";
                return;
            }
            loadPlayer(text);
        });

        playerNameInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                playerNameInput.blur();
            } else if (event.key === "Escape") {
                event.preventDefault();
                playerNameInput.value = "";
                playerNameInput.blur();
            }
        });

        bestDuoBtn.addEventListener("click", function() {
            const duoName = bestDuoBtn.dataset.player;
            if (duoName) loadPlayer(duoName);
        });

        typeButtons.forEach(function(button) {
            button.addEventListener("click", function() {
                const nextType = button.dataset.tandemType;
                if (nextType === matchType) return;
                matchType = nextType;
                syncTypeButtons();
                updateUrl();
                if (currentIgn) fetchMatches();
            });
        });

        roleButtons.forEach(function(button) {
            button.addEventListener("click", function() {
                const nextRole = button.dataset.tandemRole;
                if (nextRole === roleFilter) return;
                roleFilter = nextRole;
                syncRoleButtons();
                updateUrl();
                if (currentUser) renderFilteredStats();
            });
        });

        matchCountSlider.addEventListener("input", function() {
            matchCountInput.value = matchCountSlider.value;
        });

        matchCountSlider.addEventListener("change", function() {
            commitMatchCount(matchCountSlider.value);
        });

        matchCountInput.addEventListener("blur", function() {
            commitMatchCount(matchCountInput.value);
        });

        matchCountInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                matchCountInput.blur();
            } else if (event.key === "Escape") {
                event.preventDefault();
                matchCountInput.value = String(previousMatchCount);
                matchCountInput.blur();
            }
        });
    }

    function commitMatchCount(rawValue) {
        const parsed = parseInt(String(rawValue).trim(), 10);
        if (!Number.isFinite(parsed) || parsed < 1) {
            matchCountInput.value = String(previousMatchCount);
            matchCountSlider.value = String(previousMatchCount);
            return;
        }
        const clamped = Math.min(Math.max(parsed, 1), MAX_MATCH_COUNT);
        matchCountInput.value = String(clamped);
        matchCountInput.placeholder = String(clamped);
        matchCountSlider.value = String(clamped);
        if (clamped === previousMatchCount) return;
        matchCount = clamped;
        previousMatchCount = clamped;
        updateUrl();
        if (currentIgn) fetchMatches();
    }

    async function loadPlayer(ign) {
        const serial = ++requestSerial;
        currentIgn = ign;
        currentUser = null;
        fetchedMatches = [];

        playerNameInput.placeholder = ign;
        playerNameInput.value = "";
        playerModel.src = SKIN_RENDER_BASE + encodeURIComponent(ign);
        updateUrl();

        setNameplateLoading(true);
        setMatchesLoading(true, "Loading . .");
        configUI.style.display = "none";
        dataWrap.style.display = "none";

        try {
            const userRes = await fetch(TANDEM_API_BASE + "/users/" + encodeURIComponent(ign));
            if (serial !== requestSerial) return;

            if (!userRes.ok) {
                setNameplateLoading(false);
                resetNameplateStats();
                setMatchesLoading(false, userRes.status === 404 ? "Player not found on MCSR Tandem" : "Tandem API error (" + userRes.status + ")");
                return;
            }

            const userPayload = await userRes.json();
            if (serial !== requestSerial) return;

            if (userPayload.status !== "success" || !userPayload.data) {
                setNameplateLoading(false);
                resetNameplateStats();
                setMatchesLoading(false, "Unable to load player profile");
                return;
            }

            currentUser = userPayload.data;
            currentIgn = currentUser.name || ign;
            playerNameInput.placeholder = currentIgn;
            playerModel.src = SKIN_RENDER_BASE + encodeURIComponent(currentIgn);
            pageTitle.textContent = currentIgn + " | Tandem";
            renderNameplate(currentUser);
            setNameplateLoading(false);
            updateUrl();

            await fetchMatches(serial);
        } catch (error) {
            if (serial !== requestSerial) return;
            console.error("Tandem user fetch failed:", error);
            setNameplateLoading(false);
            resetNameplateStats();
            setMatchesLoading(false, "Failed to reach MCSR Tandem API");
        }
    }

    async function fetchMatches(existingSerial) {
        const serial = existingSerial != null ? existingSerial : ++requestSerial;
        setMatchesLoading(true, "Loading matches . .");
        dataWrap.style.display = "none";

        try {
            const query = new URLSearchParams({
                type: matchType,
                count: String(matchCount)
            });
            const url = TANDEM_API_BASE + "/users/" + encodeURIComponent(currentUser ? currentUser.uuid : currentIgn) + "/matches?" + query.toString();
            const res = await fetch(url);
            if (serial !== requestSerial) return;

            if (!res.ok) {
                configUI.style.display = "flex";
                setMatchesLoading(false, "Failed to load matches (" + res.status + ")");
                return;
            }

            const payload = await res.json();
            if (serial !== requestSerial) return;

            fetchedMatches = Array.isArray(payload.data) ? payload.data : [];
            configUI.style.display = "flex";
            setMatchesLoading(false, "");
            dataWrap.style.display = "block";
            renderFilteredStats();
        } catch (error) {
            if (serial !== requestSerial) return;
            console.error("Tandem matches fetch failed:", error);
            configUI.style.display = "flex";
            setMatchesLoading(false, "Failed to fetch Tandem matches");
        }
    }

    function renderNameplate(user) {
        const duosStats = user.statistics && user.statistics.total && user.statistics.total.duos
            ? user.statistics.total.duos
            : (user.statistics && user.statistics.season ? user.statistics.season.duos : null);

        if (duosStats && duosStats.bestTime > 0) {
            pbLabel.textContent = "PB: " + formatMs(duosStats.bestTime);
        } else {
            pbLabel.textContent = "PB: N/A";
        }

        if (duosStats && duosStats.played > 0) {
            const wr = typeof duosStats.winrate === "number"
                ? (duosStats.winrate * 100).toFixed(1) + "%"
                : formatPercent(duosStats.wins, duosStats.wins + duosStats.losses);
            winRateLabel.replaceChildren(
                document.createTextNode("W/L%: " + wr + " ("),
                createSpan("tandemStatWin", duosStats.wins + "W"),
                document.createTextNode("-"),
                createSpan("tandemStatLoss", duosStats.losses + "L"),
                document.createTextNode(")")
            );
        } else {
            winRateLabel.textContent = "W/L%: N/A";
        }

        const duosRank = user.duos;
        if (duosRank && typeof duosRank.points === "number" && duosRank.placementsLeft === 0) {
            const tier = getRankTier(duosRank.points);
            applyRankIcon(tier);
            const placeText = duosRank.place ? " (#" + duosRank.place + ")" : "";
            eloText.textContent = duosRank.points + " " + tier.name + placeText;
        } else if (duosRank && duosRank.placementsLeft > 0) {
            clearRankIcon();
            eloText.textContent = "Unranked (" + duosRank.placementsLeft + " placements left)";
        } else {
            clearRankIcon();
            eloText.textContent = "Rating: N/A";
        }

        const bestDuo = duosStats && duosStats.bestDuo && duosStats.bestDuo.user ? duosStats.bestDuo : null;
        if (bestDuo) {
            bestDuoBtn.textContent = bestDuo.user.name + " (" + bestDuo.wins + "W/" + bestDuo.matches + ")";
            bestDuoBtn.dataset.player = bestDuo.user.name;
            bestDuoLabel.hidden = false;
        } else {
            bestDuoLabel.hidden = true;
        }
    }

    function resetNameplateStats() {
        pbLabel.textContent = "PB: N/A";
        winRateLabel.textContent = "W/L%: N/A";
        clearRankIcon();
        eloText.textContent = "Rating: N/A";
        bestDuoLabel.hidden = true;
    }

    function getRankTier(points) {
        for (const tier of RANK_TIERS) {
            if (points >= tier.min) return tier;
        }
        return RANK_TIERS[RANK_TIERS.length - 1];
    }

    function applyRankIcon(tier) {
        rankIcon.hidden = false;
        rankIcon.title = tier.name;
        if (tier.isWither) {
            rankIcon.classList.add("isWither");
            rankIcon.style.backgroundImage = "";
        } else {
            rankIcon.classList.remove("isWither");
            rankIcon.style.backgroundImage = "url('images/tandem/rank/" + tier.icon + ".png')";
        }
    }

    function clearRankIcon() {
        rankIcon.hidden = true;
        rankIcon.classList.remove("isWither");
        rankIcon.style.backgroundImage = "";
        rankIcon.title = "";
    }

    function findPlayerEntry(match) {
        if (!match || !Array.isArray(match.players)) return null;
        if (currentUser && currentUser.uuid) {
            const byUuid = match.players.find(p => p.user && p.user.uuid === currentUser.uuid);
            if (byUuid) return byUuid;
        }
        const lower = currentIgn.toLowerCase();
        return match.players.find(p => p.user && p.user.name && p.user.name.toLowerCase() === lower) || null;
    }

    function renderFilteredStats() {
        let leadTotal = 0;
        let wingTotal = 0;
        const enriched = [];

        for (const match of fetchedMatches) {
            const player = findPlayerEntry(match);
            if (!player) continue;
            if (player.lead) leadTotal++;
            else wingTotal++;
            enriched.push({ match, player });
        }

        allCountEl.textContent = "(" + enriched.length + ")";
        leadCountEl.textContent = "(" + leadTotal + ")";
        wingCountEl.textContent = "(" + wingTotal + ")";

        const filtered = enriched.filter(function(item) {
            if (roleFilter === "lead") return item.player.lead === true;
            if (roleFilter === "wing") return item.player.lead === false;
            return true;
        });

        const splits = {
            overworld: [0, 0],
            nether: [0, 0],
            bastion: [0, 0],
            fortress: [0, 0],
            blind: [0, 0],
            stronghold: [0, 0],
            end: [0, 0]
        };

        const timestamps = {
            enter_nether: [0, 0],
            enter_bastion: [0, 0],
            enter_fortress: [0, 0],
            blind: [0, 0],
            enter_stronghold: [0, 0],
            enter_end: [0, 0],
            completions: [0, 0]
        };

        const overworlds = {
            buried_treasure: [0, 0],
            village: [0, 0],
            shipwreck: [0, 0],
            desert_temple: [0, 0],
            ruined_portal: [0, 0]
        };

        const bastions = {
            bridge: [0, 0],
            housing: [0, 0],
            stables: [0, 0],
            treasure: [0, 0]
        };

        let wins = 0;
        let losses = 0;
        let draws = 0;
        let completions = 0;
        let bestTime = null;
        let netElo = 0;
        let hasElo = false;

        for (const { match, player } of filtered) {
            const status = String(player.status || "").toUpperCase();
            if (match.rated) {
                if (status === "DRAW") {
                    draws++;
                } else if (player.placement === 1 || status === "WON") {
                    wins++;
                } else {
                    losses++;
                }
                if (typeof player.pointsBefore === "number" && typeof player.pointsAfter === "number") {
                    netElo += (player.pointsAfter - player.pointsBefore);
                    hasElo = true;
                }
            } else {
                if (status === "FINISHED" || status === "WON") {
                    wins++;
                } else if (status === "DRAW") {
                    draws++;
                } else {
                    losses++;
                }
            }

            const playerUuid = player.user && player.user.uuid;
            const rawSplits = Array.isArray(match.splits)
                ? match.splits.filter(s => s.uuid === playerUuid && typeof s.time === "number" && s.time >= 0)
                : [];

            // Keep earliest time per split name
            const splitMap = {};
            for (const s of rawSplits) {
                if (splitMap[s.split] == null || s.time < splitMap[s.split]) {
                    splitMap[s.split] = s.time;
                }
            }

            // Completion time
            const finishTime = (status === "FINISHED" && player.time > 0)
                ? player.time
                : (splitMap.finish > 0 ? splitMap.finish : null);

            if (finishTime != null) {
                completions++;
                timestamps.completions[0] += finishTime;
                timestamps.completions[1] += 1;
                if (bestTime === null || finishTime < bestTime) {
                    bestTime = finishTime;
                }
            }

            // Record timestamps
            for (const key of ["enter_nether", "enter_bastion", "enter_fortress", "blind", "enter_stronghold", "enter_end"]) {
                if (splitMap[key] != null) {
                    timestamps[key][0] += splitMap[key];
                    timestamps[key][1] += 1;
                }
            }

            // Build chronological milestone list for accurate segment durations
            // (handles Lead vs Wing differing routes, e.g. Fortress-first or skipping Bastion/Fortress)
            const ordered = Object.entries(splitMap)
                .map(([name, time]) => ({ name, time }))
                .sort((a, b) => a.time - b.time);

            function nextSplitAfter(splitName, allowedNext) {
                const startTime = splitMap[splitName];
                if (startTime == null) return null;
                let best = null;
                for (const item of ordered) {
                    if (item.name === splitName) continue;
                    if (allowedNext && !allowedNext.has(item.name)) continue;
                    if (item.time >= startTime) {
                        if (best === null || item.time < best) {
                            best = item.time;
                        }
                    }
                }
                return best;
            }

            // Overworld split
            if (splitMap.enter_nether != null) {
                splits.overworld[0] += splitMap.enter_nether;
                splits.overworld[1] += 1;
                if (match.seedType && overworlds[match.seedType]) {
                    overworlds[match.seedType][0] += splitMap.enter_nether;
                    overworlds[match.seedType][1] += 1;
                }
            }

            // Nether terrain split (enter_nether -> first of bastion/fortress/blind)
            const afterNether = nextSplitAfter("enter_nether", new Set(["enter_bastion", "enter_fortress", "blind"]));
            if (afterNether != null) {
                splits.nether[0] += afterNether - splitMap.enter_nether;
                splits.nether[1] += 1;
            }

            // Bastion split
            const afterBastion = nextSplitAfter("enter_bastion", new Set(["enter_fortress", "blind", "enter_stronghold", "enter_end", "finish"]));
            if (afterBastion != null) {
                const dur = afterBastion - splitMap.enter_bastion;
                splits.bastion[0] += dur;
                splits.bastion[1] += 1;
                if (match.bastionType && bastions[match.bastionType]) {
                    bastions[match.bastionType][0] += dur;
                    bastions[match.bastionType][1] += 1;
                }
            }

            // Fortress split
            const afterFortress = nextSplitAfter("enter_fortress", new Set(["enter_bastion", "blind", "enter_stronghold", "enter_end", "finish"]));
            if (afterFortress != null) {
                splits.fortress[0] += afterFortress - splitMap.enter_fortress;
                splits.fortress[1] += 1;
            }

            // Blind split
            if (splitMap.blind != null && splitMap.enter_stronghold != null && splitMap.enter_stronghold >= splitMap.blind) {
                splits.blind[0] += splitMap.enter_stronghold - splitMap.blind;
                splits.blind[1] += 1;
            }

            // Stronghold split
            if (splitMap.enter_stronghold != null && splitMap.enter_end != null && splitMap.enter_end >= splitMap.enter_stronghold) {
                splits.stronghold[0] += splitMap.enter_end - splitMap.enter_stronghold;
                splits.stronghold[1] += 1;
            }

            // End split
            if (splitMap.enter_end != null && finishTime != null && finishTime >= splitMap.enter_end) {
                splits.end[0] += finishTime - splitMap.enter_end;
                splits.end[1] += 1;
            }
        }

        // Update summary strip
        const roleName = roleFilter === "lead" ? "Lead" : (roleFilter === "wing" ? "Wing" : "All roles");
        const queueName = matchType === "rated" ? "Ranked" : "Custom";
        filteredCountEl.textContent = filtered.length + " / " + enriched.length + " (" + roleName + ")";

        if (matchType === "rated") {
            recordLabelEl.textContent = "Winrate / Elo";
            const wrText = (wins + losses) > 0 ? formatPercent(wins, wins + losses) : "N/A";
            const nodes = [
                createSpan("tandemStatWin", wins + "W"),
                document.createTextNode("-"),
                createSpan("tandemStatLoss", losses + "L"),
                document.createTextNode(" " + wrText)
            ];
            if (hasElo) {
                nodes.push(document.createTextNode(" ("));
                nodes.push(createSpan(netElo >= 0 ? "tandemStatWin" : "tandemStatLoss", (netElo >= 0 ? "+" : "") + netElo));
                nodes.push(document.createTextNode(")"));
            }
            filteredRecordEl.replaceChildren(...nodes);
        } else {
            recordLabelEl.textContent = "Custom Rooms";
            filteredRecordEl.textContent = completions + " finished / " + filtered.length + " played";
        }

        filteredCompletionsEl.textContent = completions + " (" + formatPercent(completions, filtered.length) + ")";
        const avgCompStr = timestamps.completions[1] > 0 ? formatMs(timestamps.completions[0] / timestamps.completions[1]) : "N/A";
        const bestStr = bestTime != null ? formatMs(bestTime) : "N/A";
        filteredTimesEl.textContent = bestStr + " / " + avgCompStr;

        // Update Splits card
        splitEls.overworld.textContent = formatAvg(splits.overworld);
        splitEls.nether.textContent = formatAvg(splits.nether);
        splitEls.bastion.textContent = formatAvg(splits.bastion);
        splitEls.fortress.textContent = formatAvg(splits.fortress);
        splitEls.blind.textContent = formatAvg(splits.blind);
        splitEls.stronghold.textContent = formatAvg(splits.stronghold);
        splitEls.end.textContent = formatAvg(splits.end);

        let splitSum = 0;
        let activeSplitCount = 0;
        for (const key of ["overworld", "nether", "bastion", "fortress", "blind", "stronghold", "end"]) {
            if (splits[key][1] > 0) {
                splitSum += splits[key][0] / splits[key][1];
                activeSplitCount++;
            }
        }
        splitEls.completion.textContent = activeSplitCount === 7
            ? formatMs(splitSum) + " (Splits)"
            : "N/A";

        // Update Timestamps card
        timestampEls.enter_nether.textContent = formatAvg(timestamps.enter_nether);
        timestampEls.enter_bastion.textContent = formatAvg(timestamps.enter_bastion);
        timestampEls.enter_fortress.textContent = formatAvg(timestamps.enter_fortress);
        timestampEls.blind.textContent = formatAvg(timestamps.blind);
        timestampEls.enter_stronghold.textContent = formatAvg(timestamps.enter_stronghold);
        timestampEls.enter_end.textContent = formatAvg(timestamps.enter_end);
        timestampEls.avgCompletion.textContent = formatAvg(timestamps.completions);

        // Update Overworlds card
        for (const key of Object.keys(overworldEls)) {
            overworldEls[key].textContent = formatAvg(overworlds[key]);
        }

        // Update Bastions card
        for (const key of Object.keys(bastionEls)) {
            bastionEls[key].textContent = formatAvg(bastions[key]);
        }

        // Update Recent Matches table
        matchesMetaEl.textContent = queueName + " • " + roleName + " • " + filtered.length + " match" + (filtered.length === 1 ? "" : "es");
        renderMatchesTable(filtered);
    }

    function renderMatchesTable(filtered) {
        matchesBodyEl.replaceChildren();

        if (filtered.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 6;
            td.className = "tandemEmptyRow";
            td.textContent = "No " + (matchType === "rated" ? "ranked" : "custom") + " matches found for this role filter.";
            tr.appendChild(td);
            matchesBodyEl.appendChild(tr);
            return;
        }

        for (const { match, player } of filtered) {
            const tr = document.createElement("tr");

            // Role cell
            const roleTd = document.createElement("td");
            const roleBadge = document.createElement("span");
            roleBadge.className = "tandemRoleBadge";
            const roleImg = document.createElement("img");
            roleImg.className = "tandemRoleIcon";
            roleImg.src = player.lead ? "images/tandem/roles/lead.png" : "images/tandem/roles/wing.png";
            roleImg.alt = "";
            roleImg.setAttribute("aria-hidden", "true");
            const roleText = document.createElement("span");
            roleText.textContent = player.lead ? "Lead" : "Wing";
            roleBadge.append(roleImg, roleText);
            roleTd.appendChild(roleBadge);

            // Result cell
            const resultTd = document.createElement("td");
            const resultBadge = document.createElement("span");
            const status = String(player.status || "").toUpperCase();
            let resultLabel = status || "ENDED";
            let resultClass = "isNeutral";

            if (match.rated) {
                if (status === "DRAW") {
                    resultLabel = "DRAW";
                    resultClass = "isNeutral";
                } else if (player.placement === 1 || status === "WON") {
                    resultLabel = "WIN";
                    resultClass = "isWin";
                } else {
                    resultLabel = status === "FORFEIT" ? "FF" : "LOSS";
                    resultClass = "isLoss";
                }
            } else {
                if (status === "FINISHED" || status === "WON") {
                    resultLabel = "FINISHED";
                    resultClass = "isWin";
                } else if (status === "DRAW") {
                    resultLabel = "DRAW";
                    resultClass = "isNeutral";
                } else {
                    resultLabel = status || "DNF";
                    resultClass = "isLoss";
                }
            }

            resultBadge.className = "tandemResultBadge " + resultClass;
            resultBadge.textContent = resultLabel;

            if (match.rated && typeof player.pointsBefore === "number" && typeof player.pointsAfter === "number") {
                const delta = player.pointsAfter - player.pointsBefore;
                const deltaSpan = document.createElement("span");
                deltaSpan.className = "tandemEloDelta";
                deltaSpan.textContent = "(" + (delta >= 0 ? "+" : "") + delta + ")";
                resultBadge.appendChild(deltaSpan);
            }
            resultTd.appendChild(resultBadge);

            // Time cell
            const timeTd = document.createElement("td");
            timeTd.textContent = player.time > 0 ? formatMs(player.time) : "—";

            // Teammate cell
            const mateTd = document.createElement("td");
            const teammates = (match.players || []).filter(p => p.team === player.team && p.user && (!player.user || p.user.uuid !== player.user.uuid));
            if (teammates.length > 0) {
                teammates.forEach(function(mate, idx) {
                    if (idx > 0) mateTd.appendChild(document.createTextNode(", "));
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "tandemInlineLink";
                    btn.textContent = mate.user.name;
                    btn.addEventListener("click", function() {
                        loadPlayer(mate.user.name);
                    });
                    mateTd.appendChild(btn);
                });
            } else {
                mateTd.textContent = "Solo";
            }

            // Seed / Bastion cell
            const seedTd = document.createElement("td");
            const owLabel = SEED_LABELS[match.seedType] || formatKey(match.seedType) || "—";
            const bastionLabel = BASTION_LABELS[match.bastionType] || formatKey(match.bastionType) || "—";
            seedTd.textContent = owLabel + " / " + bastionLabel;

            // RNG Seed link cell
            const rngTd = document.createElement("td");
            if (match.seeds && match.seeds.rng) {
                const link = document.createElement("a");
                link.className = "tandemSeedLink";
                link.href = "/?view=seed&seed=" + encodeURIComponent(match.seeds.rng);
                link.textContent = "Seed";
                link.title = "Inspect RNG seed " + match.seeds.rng;
                rngTd.appendChild(link);
            } else {
                rngTd.textContent = "—";
            }

            tr.append(roleTd, resultTd, timeTd, mateTd, seedTd, rngTd);
            matchesBodyEl.appendChild(tr);
        }
    }

    function syncTypeButtons() {
        typeButtons.forEach(function(btn) {
            btn.setAttribute("aria-pressed", String(btn.dataset.tandemType === matchType));
        });
    }

    function syncRoleButtons() {
        roleButtons.forEach(function(btn) {
            btn.setAttribute("aria-pressed", String(btn.dataset.tandemRole === roleFilter));
        });
    }

    function setNameplateLoading(isLoading) {
        if (isLoading) {
            nameplateParrot.src = randomParrot();
            playerModel.style.visibility = "hidden";
            playerNameContainer.style.display = "none";
            playerInfoContainer.style.display = "none";
            nameplateLoading.style.display = "inline";
        } else {
            playerModel.style.visibility = "visible";
            playerNameContainer.style.display = "inline";
            playerInfoContainer.style.display = "flex";
            nameplateLoading.style.display = "none";
        }
    }

    function setMatchesLoading(isLoading, message) {
        if (isLoading) {
            loadingParrot.src = randomParrot();
            loadingText.textContent = message || "Loading . .";
            loadingText.style.display = "block";
            loadingParrot.style.display = "inline";
        } else if (message) {
            loadingText.textContent = message;
            loadingText.style.display = "block";
            loadingParrot.style.display = "none";
        } else {
            loadingText.style.display = "none";
            loadingParrot.style.display = "none";
        }
    }

    function updateUrl() {
        const url = new URL(window.location.href);
        url.pathname = "/";
        url.searchParams.set("view", "tandem");
        if (currentIgn) url.searchParams.set("player", currentIgn);
        else url.searchParams.delete("player");
        url.searchParams.set("type", matchType);
        url.searchParams.set("role", roleFilter);
        url.searchParams.set("count", String(matchCount));
        history.replaceState(null, "", url.pathname + url.search + url.hash);
        const tandemTab = document.getElementById("tandemTab");
        if (tandemTab) tandemTab.href = url.pathname + url.search + url.hash;
    }

    function parseMatchType(val) {
        return val === "custom" ? "custom" : "rated";
    }

    function parseRoleFilter(val) {
        if (val === "lead" || val === "wing") return val;
        return "all";
    }

    function parseMatchCount(val) {
        const parsed = parseInt(String(val || ""), 10);
        if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_MATCH_COUNT;
        return Math.min(parsed, MAX_MATCH_COUNT);
    }

    function formatAvg(pair) {
        if (!pair || !pair[1]) return "N/A (0)";
        return formatMs(pair[0] / pair[1]) + " (" + pair[1] + ")";
    }

    function formatMs(ms) {
        if (!Number.isFinite(ms) || ms < 0) return "N/A";
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
    }

    function formatPercent(num, den) {
        if (!den) return "N/A";
        return ((num / den) * 100).toFixed(1) + "%";
    }

    function formatKey(value) {
        if (!value) return "";
        return String(value)
            .split("_")
            .map(part => part ? part[0].toUpperCase() + part.slice(1) : "")
            .join(" ");
    }

    function createSpan(className, text) {
        const span = document.createElement("span");
        span.className = className;
        span.textContent = text;
        return span;
    }

    function randomParrot() {
        return PARROTS[Math.floor(Math.random() * PARROTS.length)];
    }
})();
