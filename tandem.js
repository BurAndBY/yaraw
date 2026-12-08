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

    const SPLIT_KEYS = ["overworld", "nether", "bastion", "fortress", "blind", "stronghold", "end"];
    const TIMESTAMP_KEYS = ["enter_nether", "enter_bastion", "enter_fortress", "blind", "enter_stronghold", "enter_end"];
    const OVERWORLD_KEYS = ["buried_treasure", "village", "shipwreck", "desert_temple", "ruined_portal"];
    const BASTION_KEYS = ["bridge", "housing", "stables", "treasure"];

    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get("view") !== "tandem") return;

    // Single-player DOM elements
    const pageTitle = document.getElementById("pageTitle");
    const singleNameplate = document.getElementById("tandemNameplate");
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

    const loadingScreen = document.getElementById("tandemLoadingScreen");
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

    // Versus DOM elements
    const versusButton = document.getElementById("tandemVersusButton");
    const versusSearch = document.getElementById("tandemVersusSearch");
    const versusSearchText = document.getElementById("tandemVersusSearchText");
    const versusWrap = document.getElementById("tandemVersusWrap");
    const versusGrid = document.getElementById("tandemVersusGrid");
    const backButton = document.getElementById("tandemBackButton");

    // Single-player state
    let currentIgn = "";
    let currentUser = null;
    let fetchedMatches = [];
    let matchType = parseMatchType(currentUrl.searchParams.get("type"));
    let roleFilter = parseRoleFilter(currentUrl.searchParams.get("role"));
    let matchCount = parseMatchCount(currentUrl.searchParams.get("count"));
    let previousMatchCount = matchCount;
    let requestSerial = 0;

    // Versus state
    let isVersusMode = false;
    let versusSearchOpen = false;
    let versusSlots = [];

    // Initialize controls
    syncTypeButtons();
    syncRoleButtons();
    matchCountSlider.value = String(matchCount);
    matchCountInput.value = String(matchCount);
    matchCountInput.placeholder = String(matchCount);

    bindEvents();

    // Check URL for initial state
    const versusParam = currentUrl.searchParams.get("versus") === "1";
    const p1Param = (currentUrl.searchParams.get("p1") || "").trim();
    const p2Param = (currentUrl.searchParams.get("p2") || "").trim();
    const initialPlayer = (currentUrl.searchParams.get("player") || "").trim();

    if (versusParam && p1Param && p2Param) {
        enterVersusMode(p1Param, p2Param, {
            type1: parseMatchType(currentUrl.searchParams.get("type1")),
            role1: parseRoleFilter(currentUrl.searchParams.get("role1")),
            count1: parseMatchCount(currentUrl.searchParams.get("count1")),
            type2: parseMatchType(currentUrl.searchParams.get("type2")),
            role2: parseRoleFilter(currentUrl.searchParams.get("role2")),
            count2: parseMatchCount(currentUrl.searchParams.get("count2"))
        });
    } else if (initialPlayer) {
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

        versusButton.addEventListener("click", function() {
            if (!currentIgn) return;
            versusSearchOpen = !versusSearchOpen;
            versusButton.setAttribute("aria-pressed", String(versusSearchOpen));
            if (versusSearchOpen) {
                dataWrap.style.display = "none";
                versusSearch.style.display = "block";
                versusSearchText.value = "";
                versusSearchText.focus();
            } else {
                versusSearch.style.display = "none";
                if (currentUser) dataWrap.style.display = "block";
            }
        });

        versusSearchText.addEventListener("blur", function() {
            const p2 = versusSearchText.value.trim();
            if (!p2 || !versusSearchOpen) return;
            versusSearchOpen = false;
            versusButton.setAttribute("aria-pressed", "false");
            versusSearch.style.display = "none";
            enterVersusMode(currentIgn, p2, {
                type1: matchType,
                role1: roleFilter,
                count1: matchCount,
                type2: matchType,
                role2: roleFilter,
                count2: matchCount
            });
        });

        versusSearchText.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                versusSearchText.blur();
            } else if (event.key === "Escape") {
                event.preventDefault();
                versusSearchText.value = "";
                versusSearchOpen = false;
                versusButton.setAttribute("aria-pressed", "false");
                versusSearch.style.display = "none";
                if (currentUser) dataWrap.style.display = "block";
            }
        });

        backButton.addEventListener("click", function() {
            exitVersusMode();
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
        versusSearchOpen = false;
        versusSearch.style.display = "none";
        versusButton.setAttribute("aria-pressed", "false");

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
            renderNameplateInto(currentUser, {
                pbLabel,
                winRateLabel,
                rankIcon,
                eloText,
                bestDuoLabel,
                bestDuoBtn
            });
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

    function renderNameplateInto(user, els) {
        const duosStats = user.statistics && user.statistics.total && user.statistics.total.duos
            ? user.statistics.total.duos
            : (user.statistics && user.statistics.season ? user.statistics.season.duos : null);

        if (duosStats && duosStats.bestTime > 0) {
            els.pbLabel.textContent = "PB: " + formatMs(duosStats.bestTime);
        } else {
            els.pbLabel.textContent = "PB: N/A";
        }

        if (duosStats && duosStats.played > 0) {
            const wr = typeof duosStats.winrate === "number"
                ? (duosStats.winrate * 100).toFixed(1) + "%"
                : formatPercent(duosStats.wins, duosStats.wins + duosStats.losses);
            els.winRateLabel.replaceChildren(
                document.createTextNode("W/L%: " + wr + " ("),
                createSpan("tandemStatWin", duosStats.wins + "W"),
                document.createTextNode("-"),
                createSpan("tandemStatLoss", duosStats.losses + "L"),
                document.createTextNode(")")
            );
        } else {
            els.winRateLabel.textContent = "W/L%: N/A";
        }

        const duosRank = user.duos;
        if (duosRank && typeof duosRank.points === "number" && duosRank.placementsLeft === 0) {
            const tier = getRankTier(duosRank.points);
            applyRankIconTo(els.rankIcon, tier);
            const placeText = duosRank.place ? " (#" + duosRank.place + ")" : "";
            els.eloText.textContent = duosRank.points + " " + tier.name + placeText;
        } else if (duosRank && duosRank.placementsLeft > 0) {
            clearRankIconOn(els.rankIcon);
            els.eloText.textContent = "Unranked (" + duosRank.placementsLeft + " placements left)";
        } else {
            clearRankIconOn(els.rankIcon);
            els.eloText.textContent = "Rating: N/A";
        }

        const bestDuo = duosStats && duosStats.bestDuo && duosStats.bestDuo.user ? duosStats.bestDuo : null;
        if (bestDuo) {
            els.bestDuoBtn.textContent = bestDuo.user.name + " (" + bestDuo.wins + "W/" + bestDuo.matches + ")";
            els.bestDuoBtn.dataset.player = bestDuo.user.name;
            els.bestDuoLabel.hidden = false;
        } else {
            els.bestDuoLabel.hidden = true;
        }
    }

    function resetNameplateStats() {
        pbLabel.textContent = "PB: N/A";
        winRateLabel.textContent = "W/L%: N/A";
        clearRankIconOn(rankIcon);
        eloText.textContent = "Rating: N/A";
        bestDuoLabel.hidden = true;
    }

    function getRankTier(points) {
        for (const tier of RANK_TIERS) {
            if (points >= tier.min) return tier;
        }
        return RANK_TIERS[RANK_TIERS.length - 1];
    }

    function applyRankIconTo(iconEl, tier) {
        iconEl.hidden = false;
        iconEl.title = tier.name;
        if (tier.isWither) {
            iconEl.classList.add("isWither");
            iconEl.style.backgroundImage = "";
        } else {
            iconEl.classList.remove("isWither");
            iconEl.style.backgroundImage = "url('images/tandem/rank/" + tier.icon + ".png')";
        }
    }

    function clearRankIconOn(iconEl) {
        iconEl.hidden = true;
        iconEl.classList.remove("isWither");
        iconEl.style.backgroundImage = "";
        iconEl.title = "";
    }

    function findPlayerEntry(match, userObj, ignFallback) {
        if (!match || !Array.isArray(match.players)) return null;
        if (userObj && userObj.uuid) {
            const byUuid = match.players.find(p => p.user && p.user.uuid === userObj.uuid);
            if (byUuid) return byUuid;
        }
        const lower = (ignFallback || "").toLowerCase();
        return match.players.find(p => p.user && p.user.name && p.user.name.toLowerCase() === lower) || null;
    }

    function computeTandemStats(matches, userObj, ignFallback, role, type) {
        let leadTotal = 0;
        let wingTotal = 0;
        const enriched = [];

        for (const match of matches) {
            const player = findPlayerEntry(match, userObj, ignFallback);
            if (!player) continue;
            if (player.lead) leadTotal++;
            else wingTotal++;
            enriched.push({ match, player });
        }

        const filtered = enriched.filter(function(item) {
            if (role === "lead") return item.player.lead === true;
            if (role === "wing") return item.player.lead === false;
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

            const splitMap = {};
            for (const s of rawSplits) {
                if (splitMap[s.split] == null || s.time < splitMap[s.split]) {
                    splitMap[s.split] = s.time;
                }
            }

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

            for (const key of TIMESTAMP_KEYS) {
                if (splitMap[key] != null) {
                    timestamps[key][0] += splitMap[key];
                    timestamps[key][1] += 1;
                }
            }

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

            if (splitMap.enter_nether != null) {
                splits.overworld[0] += splitMap.enter_nether;
                splits.overworld[1] += 1;
                if (match.seedType && overworlds[match.seedType]) {
                    overworlds[match.seedType][0] += splitMap.enter_nether;
                    overworlds[match.seedType][1] += 1;
                }
            }

            const afterNether = nextSplitAfter("enter_nether", new Set(["enter_bastion", "enter_fortress", "blind"]));
            if (afterNether != null) {
                splits.nether[0] += afterNether - splitMap.enter_nether;
                splits.nether[1] += 1;
            }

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

            const afterFortress = nextSplitAfter("enter_fortress", new Set(["enter_bastion", "blind", "enter_stronghold", "enter_end", "finish"]));
            if (afterFortress != null) {
                splits.fortress[0] += afterFortress - splitMap.enter_fortress;
                splits.fortress[1] += 1;
            }

            if (splitMap.blind != null && splitMap.enter_stronghold != null && splitMap.enter_stronghold >= splitMap.blind) {
                splits.blind[0] += splitMap.enter_stronghold - splitMap.blind;
                splits.blind[1] += 1;
            }

            if (splitMap.enter_stronghold != null && splitMap.enter_end != null && splitMap.enter_end >= splitMap.enter_stronghold) {
                splits.stronghold[0] += splitMap.enter_end - splitMap.enter_stronghold;
                splits.stronghold[1] += 1;
            }

            if (splitMap.enter_end != null && finishTime != null && finishTime >= splitMap.enter_end) {
                splits.end[0] += finishTime - splitMap.enter_end;
                splits.end[1] += 1;
            }
        }

        let splitSum = 0;
        let activeSplitCount = 0;
        for (const key of SPLIT_KEYS) {
            if (splits[key][1] > 0) {
                splitSum += splits[key][0] / splits[key][1];
                activeSplitCount++;
            }
        }
        const completionAvgMs = activeSplitCount === 7 ? splitSum : null;

        return {
            totalCount: enriched.length,
            leadTotal,
            wingTotal,
            filtered,
            wins,
            losses,
            draws,
            completions,
            bestTime,
            netElo,
            hasElo,
            splits,
            timestamps,
            overworlds,
            bastions,
            completionAvgMs,
            role,
            type
        };
    }

    function applyComputedStatsToDom(stats, els) {
        els.allCountEl.textContent = "(" + stats.totalCount + ")";
        els.leadCountEl.textContent = "(" + stats.leadTotal + ")";
        els.wingCountEl.textContent = "(" + stats.wingTotal + ")";

        const roleName = stats.role === "lead" ? "Lead" : (stats.role === "wing" ? "Wing" : "All roles");
        const queueName = stats.type === "rated" ? "Ranked" : "Custom";
        els.filteredCountEl.textContent = stats.filtered.length + " / " + stats.totalCount + " (" + roleName + ")";

        if (stats.type === "rated") {
            els.recordLabelEl.textContent = "Winrate / Elo";
            const wrText = (stats.wins + stats.losses) > 0 ? formatPercent(stats.wins, stats.wins + stats.losses) : "N/A";
            const nodes = [
                createSpan("tandemStatWin", stats.wins + "W"),
                document.createTextNode("-"),
                createSpan("tandemStatLoss", stats.losses + "L"),
                document.createTextNode(" " + wrText)
            ];
            if (stats.hasElo) {
                nodes.push(document.createTextNode(" ("));
                nodes.push(createSpan(stats.netElo >= 0 ? "tandemStatWin" : "tandemStatLoss", (stats.netElo >= 0 ? "+" : "") + stats.netElo));
                nodes.push(document.createTextNode(")"));
            }
            els.filteredRecordEl.replaceChildren(...nodes);
        } else {
            els.recordLabelEl.textContent = "Custom Rooms";
            els.filteredRecordEl.textContent = stats.completions + " finished / " + stats.filtered.length + " played";
        }

        els.filteredCompletionsEl.textContent = stats.completions + " (" + formatPercent(stats.completions, stats.filtered.length) + ")";
        const avgCompStr = stats.timestamps.completions[1] > 0 ? formatMs(stats.timestamps.completions[0] / stats.timestamps.completions[1]) : "N/A";
        const bestStr = stats.bestTime != null ? formatMs(stats.bestTime) : "N/A";
        els.filteredTimesEl.textContent = bestStr + " / " + avgCompStr;

        for (const key of SPLIT_KEYS) {
            els.splitEls[key].textContent = formatAvg(stats.splits[key]);
        }
        els.splitEls.completion.textContent = stats.completionAvgMs != null
            ? formatMs(stats.completionAvgMs) + " (Splits)"
            : "N/A";

        for (const key of TIMESTAMP_KEYS) {
            els.timestampEls[key].textContent = formatAvg(stats.timestamps[key]);
        }
        els.timestampEls.avgCompletion.textContent = formatAvg(stats.timestamps.completions);

        for (const key of OVERWORLD_KEYS) {
            els.overworldEls[key].textContent = formatAvg(stats.overworlds[key]);
        }

        for (const key of BASTION_KEYS) {
            els.bastionEls[key].textContent = formatAvg(stats.bastions[key]);
        }

        els.matchesMetaEl.textContent = queueName + " • " + roleName + " • " + stats.filtered.length + " match" + (stats.filtered.length === 1 ? "" : "es");
        renderMatchesTableInto(stats.filtered, stats.type, els.matchesBodyEl, els.onSelectPlayer);
    }

    function renderFilteredStats() {
        const stats = computeTandemStats(fetchedMatches, currentUser, currentIgn, roleFilter, matchType);
        applyComputedStatsToDom(stats, {
            allCountEl,
            leadCountEl,
            wingCountEl,
            filteredCountEl,
            recordLabelEl,
            filteredRecordEl,
            filteredCompletionsEl,
            filteredTimesEl,
            splitEls,
            timestampEls,
            overworldEls,
            bastionEls,
            matchesMetaEl,
            matchesBodyEl,
            onSelectPlayer: loadPlayer
        });
    }

    function renderMatchesTableInto(filtered, type, bodyEl, onSelectPlayer) {
        bodyEl.replaceChildren();

        if (filtered.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 6;
            td.className = "tandemEmptyRow";
            td.textContent = "No " + (type === "rated" ? "ranked" : "custom") + " matches found for this role filter.";
            tr.appendChild(td);
            bodyEl.appendChild(tr);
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
                        onSelectPlayer(mate.user.name);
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
            bodyEl.appendChild(tr);
        }
    }

    // ===== Tandem Versus Mode =====
    function enterVersusMode(p1, p2, opts) {
        isVersusMode = true;
        singleNameplate.style.display = "none";
        configUI.style.display = "none";
        loadingScreen.style.display = "none";
        dataWrap.style.display = "none";
        versusSearch.style.display = "none";
        versusWrap.style.display = "block";

        versusGrid.replaceChildren();
        versusSlots = [
            createVersusSlot(0, p1, opts.type1, opts.role1, opts.count1),
            createVersusSlot(1, p2, opts.type2, opts.role2, opts.count2)
        ];

        versusSlots.forEach(slot => versusGrid.appendChild(slot.colEl));
        updateUrl();

        loadVersusSlot(versusSlots[0]);
        loadVersusSlot(versusSlots[1]);
    }

    function exitVersusMode() {
        const p1Slot = versusSlots[0];
        const p1Name = p1Slot ? p1Slot.ign : currentIgn;
        if (p1Slot) {
            matchType = p1Slot.matchType;
            roleFilter = p1Slot.roleFilter;
            matchCount = p1Slot.matchCount;
            previousMatchCount = matchCount;
            syncTypeButtons();
            syncRoleButtons();
            matchCountSlider.value = String(matchCount);
            matchCountInput.value = String(matchCount);
        }

        isVersusMode = false;
        versusSlots = [];
        versusGrid.replaceChildren();
        versusWrap.style.display = "none";
        singleNameplate.style.display = "";
        loadingScreen.style.display = "";

        if (p1Name) {
            loadPlayer(p1Name);
        } else {
            updateUrl();
        }
    }

    function createVersusSlot(index, initialIgn, initialType, initialRole, initialCount) {
        const col = document.createElement("div");
        col.className = "tandemVersusCol";
        const mirroredClass = index === 1 ? " isMirrored" : "";

        col.innerHTML = `
            <div class="bubble tandemVersusNameplate">
                <div style="float: left; width: 32%;">
                    <img src="images/defaultSkin.webp" onerror="this.onerror=null; this.src='images/defaultSkin.webp'" alt="Player Model" class="tandemVersusModel${mirroredClass}" data-slot="model">
                </div>
                <div style="float: left; width: 68%;">
                    <input class="tandemVersusNameInput" placeholder="${escapeAttr(initialIgn)}" autocomplete="off" data-slot="nameInput">
                    <div class="tandemVersusInfo" data-slot="info">
                        <h2 data-slot="pb">PB: N/A</h2>
                        <h2 data-slot="wr">W/L%: N/A</h2>
                        <h2 class="eloLabel">
                            <span class="tandemRankIcon" data-slot="rankIcon" aria-hidden="true" hidden></span>
                            <span data-slot="eloText">Rating: N/A</span>
                        </h2>
                        <h2 data-slot="bestDuoLabel" hidden>Best Duo: <button type="button" class="tandemInlineLink" data-slot="bestDuoBtn"></button></h2>
                    </div>
                </div>
            </div>

            <div class="tandemVersusConfig">
                <div class="tandemFilterGroup" role="group" aria-label="Match type">
                    <span class="tandemFilterLabel">Queue</span>
                    <div class="tandemSegmented">
                        <button type="button" class="tandemSegBtn" data-slot-type="rated" aria-pressed="false">Ranked</button>
                        <button type="button" class="tandemSegBtn" data-slot-type="custom" aria-pressed="false">Custom</button>
                    </div>
                </div>

                <div class="tandemFilterGroup" role="group" aria-label="Role filter">
                    <span class="tandemFilterLabel">Role</span>
                    <div class="tandemSegmented">
                        <button type="button" class="tandemSegBtn" data-slot-role="all" aria-pressed="false">All <span class="tandemRoleCount" data-slot="allCount"></span></button>
                        <button type="button" class="tandemSegBtn" data-slot-role="lead" aria-pressed="false"><img class="tandemRoleIcon" src="images/tandem/roles/lead.png" alt="" aria-hidden="true">Lead <span class="tandemRoleCount" data-slot="leadCount"></span></button>
                        <button type="button" class="tandemSegBtn" data-slot-role="wing" aria-pressed="false"><img class="tandemRoleIcon" src="images/tandem/roles/wing.png" alt="" aria-hidden="true">Wing <span class="tandemRoleCount" data-slot="wingCount"></span></button>
                    </div>
                </div>

                <div class="tandemMatchCountWrap">
                    <input type="range" min="1" max="100" value="${initialCount}" class="slider" data-slot="countSlider">
                    <h3>Matches:</h3>
                    <input class="tandemMatchCountInput" style="width: 38px; padding: 4px 0; border: 0; font-size: 12px; font-weight: 500; text-align: center;" value="${initialCount}" placeholder="${initialCount}" autocomplete="off" data-slot="countInput">
                </div>
            </div>

            <div class="tandemVersusLoading" data-slot="loading" style="display: none;">
                <p data-slot="loadingText">Loading . .</p>
                <img src="${randomParrot()}" alt="Loading" data-slot="loadingParrot">
            </div>

            <div data-slot="dataWrap" style="display: none;">
                <div class="tandemSummaryStrip">
                    <div class="tandemSummaryStat">
                        <span class="tandemSummaryLabel">Filtered Matches</span>
                        <strong data-slot="filteredCount">0</strong>
                    </div>
                    <div class="tandemSummaryStat">
                        <span class="tandemSummaryLabel" data-slot="recordLabel">Winrate</span>
                        <strong data-slot="filteredRecord">N/A</strong>
                    </div>
                    <div class="tandemSummaryStat">
                        <span class="tandemSummaryLabel">Completions</span>
                        <strong data-slot="filteredCompletions">0 (N/A)</strong>
                    </div>
                    <div class="tandemSummaryStat">
                        <span class="tandemSummaryLabel">Best / Avg Time</span>
                        <strong data-slot="filteredTimes">N/A</strong>
                    </div>
                </div>

                <ul>
                    <li>
                        <div class="bubble">
                            <h1>Splits</h1>
                            <hr>
                            <div>
                                <table>
                                    <tr><td><img src="images/Grass_Block.webp" alt="Overworld" class="dataIcon"></td><td><h3>Overworld<br><span data-split="overworld">N/A (0)</span><span class="tandemDiff" data-split-diff="overworld"></span></h3></td></tr>
                                    <tr><td><img src="images/Netherrack.webp" alt="Nether Terrain" class="dataIcon"></td><td><h3>Nether Terrain<br><span data-split="nether">N/A (0)</span><span class="tandemDiff" data-split-diff="nether"></span></h3></td></tr>
                                    <tr><td><img src="images/Gold_Block.webp" alt="Bastion" class="dataIcon"></td><td><h3>Bastion<br><span data-split="bastion">N/A (0)</span><span class="tandemDiff" data-split-diff="bastion"></span></h3></td></tr>
                                    <tr><td><img src="images/Nether_Bricks.webp" alt="Fortress" class="dataIcon"></td><td><h3>Fortress<br><span data-split="fortress">N/A (0)</span><span class="tandemDiff" data-split-diff="fortress"></span></h3></td></tr>
                                </table>
                                <table>
                                    <tr><td><img src="images/Portal.webp" alt="Blind" class="dataIcon"></td><td><h3>Blind<br><span data-split="blind">N/A (0)</span><span class="tandemDiff" data-split-diff="blind"></span></h3></td></tr>
                                    <tr><td><img src="images/End_Frame.webp" alt="Stronghold" class="dataIcon"></td><td><h3>Stronghold<br><span data-split="stronghold">N/A (0)</span><span class="tandemDiff" data-split-diff="stronghold"></span></h3></td></tr>
                                    <tr><td><img src="images/Endstone.webp" alt="End" class="dataIcon"></td><td><h3>End<br><span data-split="end">N/A (0)</span><span class="tandemDiff" data-split-diff="end"></span></h3></td></tr>
                                    <tr><td><img src="images/Dragon_Egg.webp" alt="Completion" class="dataIcon"></td><td><h3>Completion<br><span data-split="completion">N/A</span><span class="tandemDiff" data-split-diff="completion"></span></h3></td></tr>
                                </table>
                            </div>
                        </div>
                    </li>
                    <li>
                        <div class="bubble">
                            <h1>Timestamps</h1>
                            <hr>
                            <div>
                                <table>
                                    <tr><td><img src="images/Netherrack.webp" alt="Enter Nether" class="dataIcon"></td><td><h3>Enter Nether<br><span data-ts="enter_nether">N/A (0)</span><span class="tandemDiff" data-ts-diff="enter_nether"></span></h3></td></tr>
                                    <tr><td><img src="images/Gold_Block.webp" alt="Enter Bastion" class="dataIcon"></td><td><h3>Enter Bastion<br><span data-ts="enter_bastion">N/A (0)</span><span class="tandemDiff" data-ts-diff="enter_bastion"></span></h3></td></tr>
                                    <tr><td><img src="images/Nether_Bricks.webp" alt="Enter Fortress" class="dataIcon"></td><td><h3>Enter Fortress<br><span data-ts="enter_fortress">N/A (0)</span><span class="tandemDiff" data-ts-diff="enter_fortress"></span></h3></td></tr>
                                    <tr><td><img src="images/Portal.webp" alt="Blind" class="dataIcon"></td><td><h3>Blind<br><span data-ts="blind">N/A (0)</span><span class="tandemDiff" data-ts-diff="blind"></span></h3></td></tr>
                                </table>
                                <table>
                                    <tr><td><img src="images/End_Frame.webp" alt="Enter Stronghold" class="dataIcon"></td><td><h3>Enter Stronghold<br><span data-ts="enter_stronghold">N/A (0)</span><span class="tandemDiff" data-ts-diff="enter_stronghold"></span></h3></td></tr>
                                    <tr><td><img src="images/Endstone.webp" alt="Enter End" class="dataIcon"></td><td><h3>Enter End<br><span data-ts="enter_end">N/A (0)</span><span class="tandemDiff" data-ts-diff="enter_end"></span></h3></td></tr>
                                    <tr><td><img src="images/Dragon_Egg.webp" alt="Avg Completion" class="dataIcon"></td><td><h3>Avg Completion<br><span data-ts="avgCompletion">N/A (0)</span><span class="tandemDiff" data-ts-diff="avgCompletion"></span></h3></td></tr>
                                </table>
                            </div>
                        </div>
                    </li>
                    <li>
                        <div class="bubble">
                            <h1>Overworlds</h1>
                            <hr>
                            <div>
                                <table>
                                    <tr><td><img src="images/Chest.webp" alt="Buried Treasure" class="dataIcon"></td><td><h3>Buried Treasure<br><span data-ow="buried_treasure">N/A (0)</span><span class="tandemDiff" data-ow-diff="buried_treasure"></span></h3></td></tr>
                                    <tr><td><img src="images/Village.webp" alt="Village" class="dataIcon"></td><td><h3>Village<br><span data-ow="village">N/A (0)</span><span class="tandemDiff" data-ow-diff="village"></span></h3></td></tr>
                                    <tr><td><img src="images/Shipwreck.webp" alt="Shipwreck" class="dataIcon"></td><td><h3>Shipwreck<br><span data-ow="shipwreck">N/A (0)</span><span class="tandemDiff" data-ow-diff="shipwreck"></span></h3></td></tr>
                                </table>
                                <table>
                                    <tr><td><img src="images/Desert Temple.webp" alt="Desert Temple" width="56" height="48"></td><td><h3>Desert Temple<br><span data-ow="desert_temple">N/A (0)</span><span class="tandemDiff" data-ow-diff="desert_temple"></span></h3></td></tr>
                                    <tr><td><img src="images/Ruined Portal.webp" alt="Ruined Portal" width="48" height="56"></td><td><h3>Ruined Portal<br><span data-ow="ruined_portal">N/A (0)</span><span class="tandemDiff" data-ow-diff="ruined_portal"></span></h3></td></tr>
                                </table>
                            </div>
                        </div>
                    </li>
                    <li>
                        <div class="bubble">
                            <h1>Bastions</h1>
                            <hr>
                            <div>
                                <table>
                                    <tr><td><img src="images/Bridge.webp" alt="Bridge" class="bastionDataIcon"></td><td><h3>Bridge<br><span data-bastion="bridge">N/A (0)</span><span class="tandemDiff" data-bastion-diff="bridge"></span></h3></td></tr>
                                    <tr><td><img src="images/Housing.webp" alt="Housing" class="bastionDataIcon"></td><td><h3>Housing<br><span data-bastion="housing">N/A (0)</span><span class="tandemDiff" data-bastion-diff="housing"></span></h3></td></tr>
                                </table>
                                <table>
                                    <tr><td><img src="images/Stables.webp" alt="Stables" class="bastionDataIcon"></td><td><h3>Stables<br><span data-bastion="stables">N/A (0)</span><span class="tandemDiff" data-bastion-diff="stables"></span></h3></td></tr>
                                    <tr><td><img src="images/Treasure.webp" alt="Treasure" class="bastionDataIcon"></td><td><h3>Treasure<br><span data-bastion="treasure">N/A (0)</span><span class="tandemDiff" data-bastion-diff="treasure"></span></h3></td></tr>
                                </table>
                            </div>
                        </div>
                    </li>
                    <li>
                        <div class="bubble tandemMatchesBubble">
                            <div class="tandemMatchesHeader">
                                <h1>Recent Matches</h1>
                                <span class="tandemMatchesMeta" data-slot="matchesMeta"></span>
                            </div>
                            <hr>
                            <div class="tandemMatchesTableWrap">
                                <table class="tandemMatchesTable">
                                    <thead>
                                        <tr>
                                            <th scope="col">Role</th>
                                            <th scope="col">Result</th>
                                            <th scope="col">Time</th>
                                            <th scope="col">Teammate</th>
                                            <th scope="col">Seed / Bastion</th>
                                            <th scope="col">RNG</th>
                                        </tr>
                                    </thead>
                                    <tbody data-slot="matchesBody"></tbody>
                                </table>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
        `;

        const q = sel => col.querySelector(sel);
        const slot = {
            index,
            colEl: col,
            ign: initialIgn,
            user: null,
            matches: [],
            stats: null,
            matchType: initialType,
            roleFilter: initialRole,
            matchCount: initialCount,
            previousMatchCount: initialCount,
            serial: 0,
            modelEl: q('[data-slot="model"]'),
            nameInput: q('[data-slot="nameInput"]'),
            pbLabel: q('[data-slot="pb"]'),
            winRateLabel: q('[data-slot="wr"]'),
            rankIcon: q('[data-slot="rankIcon"]'),
            eloText: q('[data-slot="eloText"]'),
            bestDuoLabel: q('[data-slot="bestDuoLabel"]'),
            bestDuoBtn: q('[data-slot="bestDuoBtn"]'),
            typeButtons: Array.from(col.querySelectorAll("[data-slot-type]")),
            roleButtons: Array.from(col.querySelectorAll("[data-slot-role]")),
            allCountEl: q('[data-slot="allCount"]'),
            leadCountEl: q('[data-slot="leadCount"]'),
            wingCountEl: q('[data-slot="wingCount"]'),
            countSlider: q('[data-slot="countSlider"]'),
            countInput: q('[data-slot="countInput"]'),
            loadingEl: q('[data-slot="loading"]'),
            loadingTextEl: q('[data-slot="loadingText"]'),
            loadingParrotEl: q('[data-slot="loadingParrot"]'),
            dataWrapEl: q('[data-slot="dataWrap"]'),
            filteredCountEl: q('[data-slot="filteredCount"]'),
            recordLabelEl: q('[data-slot="recordLabel"]'),
            filteredRecordEl: q('[data-slot="filteredRecord"]'),
            filteredCompletionsEl: q('[data-slot="filteredCompletions"]'),
            filteredTimesEl: q('[data-slot="filteredTimes"]'),
            matchesMetaEl: q('[data-slot="matchesMeta"]'),
            matchesBodyEl: q('[data-slot="matchesBody"]'),
            splitEls: {
                overworld: q('[data-split="overworld"]'),
                nether: q('[data-split="nether"]'),
                bastion: q('[data-split="bastion"]'),
                fortress: q('[data-split="fortress"]'),
                blind: q('[data-split="blind"]'),
                stronghold: q('[data-split="stronghold"]'),
                end: q('[data-split="end"]'),
                completion: q('[data-split="completion"]')
            },
            splitDiffEls: {
                overworld: q('[data-split-diff="overworld"]'),
                nether: q('[data-split-diff="nether"]'),
                bastion: q('[data-split-diff="bastion"]'),
                fortress: q('[data-split-diff="fortress"]'),
                blind: q('[data-split-diff="blind"]'),
                stronghold: q('[data-split-diff="stronghold"]'),
                end: q('[data-split-diff="end"]'),
                completion: q('[data-split-diff="completion"]')
            },
            timestampEls: {
                enter_nether: q('[data-ts="enter_nether"]'),
                enter_bastion: q('[data-ts="enter_bastion"]'),
                enter_fortress: q('[data-ts="enter_fortress"]'),
                blind: q('[data-ts="blind"]'),
                enter_stronghold: q('[data-ts="enter_stronghold"]'),
                enter_end: q('[data-ts="enter_end"]'),
                avgCompletion: q('[data-ts="avgCompletion"]')
            },
            timestampDiffEls: {
                enter_nether: q('[data-ts-diff="enter_nether"]'),
                enter_bastion: q('[data-ts-diff="enter_bastion"]'),
                enter_fortress: q('[data-ts-diff="enter_fortress"]'),
                blind: q('[data-ts-diff="blind"]'),
                enter_stronghold: q('[data-ts-diff="enter_stronghold"]'),
                enter_end: q('[data-ts-diff="enter_end"]'),
                avgCompletion: q('[data-ts-diff="avgCompletion"]')
            },
            overworldEls: {
                buried_treasure: q('[data-ow="buried_treasure"]'),
                village: q('[data-ow="village"]'),
                shipwreck: q('[data-ow="shipwreck"]'),
                desert_temple: q('[data-ow="desert_temple"]'),
                ruined_portal: q('[data-ow="ruined_portal"]')
            },
            overworldDiffEls: {
                buried_treasure: q('[data-ow-diff="buried_treasure"]'),
                village: q('[data-ow-diff="village"]'),
                shipwreck: q('[data-ow-diff="shipwreck"]'),
                desert_temple: q('[data-ow-diff="desert_temple"]'),
                ruined_portal: q('[data-ow-diff="ruined_portal"]')
            },
            bastionEls: {
                bridge: q('[data-bastion="bridge"]'),
                housing: q('[data-bastion="housing"]'),
                stables: q('[data-bastion="stables"]'),
                treasure: q('[data-bastion="treasure"]')
            },
            bastionDiffEls: {
                bridge: q('[data-bastion-diff="bridge"]'),
                housing: q('[data-bastion-diff="housing"]'),
                stables: q('[data-bastion-diff="stables"]'),
                treasure: q('[data-bastion-diff="treasure"]')
            }
        };

        syncSlotButtons(slot);

        slot.nameInput.addEventListener("blur", function() {
            const nextIgn = slot.nameInput.value.trim();
            if (!nextIgn || nextIgn.toLowerCase() === slot.ign.toLowerCase()) {
                slot.nameInput.value = "";
                return;
            }
            slot.ign = nextIgn;
            slot.nameInput.placeholder = nextIgn;
            slot.nameInput.value = "";
            updateUrl();
            loadVersusSlot(slot);
        });

        slot.nameInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                slot.nameInput.blur();
            } else if (event.key === "Escape") {
                event.preventDefault();
                slot.nameInput.value = "";
                slot.nameInput.blur();
            }
        });

        slot.bestDuoBtn.addEventListener("click", function() {
            const duoName = slot.bestDuoBtn.dataset.player;
            if (!duoName) return;
            slot.ign = duoName;
            slot.nameInput.placeholder = duoName;
            updateUrl();
            loadVersusSlot(slot);
        });

        slot.typeButtons.forEach(btn => {
            btn.addEventListener("click", function() {
                const nextType = btn.dataset.slotType;
                if (nextType === slot.matchType) return;
                slot.matchType = nextType;
                syncSlotButtons(slot);
                updateUrl();
                fetchVersusSlotMatches(slot);
            });
        });

        slot.roleButtons.forEach(btn => {
            btn.addEventListener("click", function() {
                const nextRole = btn.dataset.slotRole;
                if (nextRole === slot.roleFilter) return;
                slot.roleFilter = nextRole;
                syncSlotButtons(slot);
                updateUrl();
                if (slot.user) {
                    renderVersusSlot(slot);
                    renderVersusDiffs();
                }
            });
        });

        slot.countSlider.addEventListener("input", function() {
            slot.countInput.value = slot.countSlider.value;
        });

        slot.countSlider.addEventListener("change", function() {
            commitSlotMatchCount(slot, slot.countSlider.value);
        });

        slot.countInput.addEventListener("blur", function() {
            commitSlotMatchCount(slot, slot.countInput.value);
        });

        slot.countInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                slot.countInput.blur();
            } else if (event.key === "Escape") {
                event.preventDefault();
                slot.countInput.value = String(slot.previousMatchCount);
                slot.countInput.blur();
            }
        });

        return slot;
    }

    function commitSlotMatchCount(slot, rawValue) {
        const parsed = parseInt(String(rawValue).trim(), 10);
        if (!Number.isFinite(parsed) || parsed < 1) {
            slot.countInput.value = String(slot.previousMatchCount);
            slot.countSlider.value = String(slot.previousMatchCount);
            return;
        }
        const clamped = Math.min(Math.max(parsed, 1), MAX_MATCH_COUNT);
        slot.countInput.value = String(clamped);
        slot.countInput.placeholder = String(clamped);
        slot.countSlider.value = String(clamped);
        if (clamped === slot.previousMatchCount) return;
        slot.matchCount = clamped;
        slot.previousMatchCount = clamped;
        updateUrl();
        fetchVersusSlotMatches(slot);
    }

    function syncSlotButtons(slot) {
        slot.typeButtons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.slotType === slot.matchType)));
        slot.roleButtons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.slotRole === slot.roleFilter)));
    }

    async function loadVersusSlot(slot) {
        const serial = ++slot.serial;
        slot.user = null;
        slot.matches = [];
        slot.stats = null;
        slot.modelEl.src = SKIN_RENDER_BASE + encodeURIComponent(slot.ign);
        slot.dataWrapEl.style.display = "none";
        slot.loadingEl.style.display = "block";
        slot.loadingTextEl.textContent = "Loading . .";
        slot.loadingParrotEl.src = randomParrot();
        slot.loadingParrotEl.style.display = "inline";

        try {
            const userRes = await fetch(TANDEM_API_BASE + "/users/" + encodeURIComponent(slot.ign));
            if (serial !== slot.serial || !isVersusMode) return;

            if (!userRes.ok) {
                slot.loadingParrotEl.style.display = "none";
                slot.loadingTextEl.textContent = userRes.status === 404 ? "Player not found on MCSR Tandem" : "Tandem API error (" + userRes.status + ")";
                return;
            }

            const userPayload = await userRes.json();
            if (serial !== slot.serial || !isVersusMode) return;
            if (userPayload.status !== "success" || !userPayload.data) {
                slot.loadingParrotEl.style.display = "none";
                slot.loadingTextEl.textContent = "Unable to load player profile";
                return;
            }

            slot.user = userPayload.data;
            slot.ign = slot.user.name || slot.ign;
            slot.nameInput.placeholder = slot.ign;
            slot.modelEl.src = SKIN_RENDER_BASE + encodeURIComponent(slot.ign);
            renderNameplateInto(slot.user, slot);
            updateVersusTitle();
            updateUrl();

            await fetchVersusSlotMatches(slot, serial);
        } catch (error) {
            if (serial !== slot.serial || !isVersusMode) return;
            console.error("Tandem versus user fetch failed:", error);
            slot.loadingParrotEl.style.display = "none";
            slot.loadingTextEl.textContent = "Failed to reach MCSR Tandem API";
        }
    }

    async function fetchVersusSlotMatches(slot, existingSerial) {
        const serial = existingSerial != null ? existingSerial : ++slot.serial;
        slot.dataWrapEl.style.display = "none";
        slot.loadingEl.style.display = "block";
        slot.loadingTextEl.textContent = "Loading matches . .";
        slot.loadingParrotEl.src = randomParrot();
        slot.loadingParrotEl.style.display = "inline";

        try {
            const query = new URLSearchParams({
                type: slot.matchType,
                count: String(slot.matchCount)
            });
            const url = TANDEM_API_BASE + "/users/" + encodeURIComponent(slot.user ? slot.user.uuid : slot.ign) + "/matches?" + query.toString();
            const res = await fetch(url);
            if (serial !== slot.serial || !isVersusMode) return;

            if (!res.ok) {
                slot.loadingParrotEl.style.display = "none";
                slot.loadingTextEl.textContent = "Failed to load matches (" + res.status + ")";
                return;
            }

            const payload = await res.json();
            if (serial !== slot.serial || !isVersusMode) return;

            slot.matches = Array.isArray(payload.data) ? payload.data : [];
            slot.loadingEl.style.display = "none";
            slot.dataWrapEl.style.display = "block";
            renderVersusSlot(slot);
            renderVersusDiffs();
        } catch (error) {
            if (serial !== slot.serial || !isVersusMode) return;
            console.error("Tandem versus matches fetch failed:", error);
            slot.loadingParrotEl.style.display = "none";
            slot.loadingTextEl.textContent = "Failed to fetch Tandem matches";
        }
    }

    function renderVersusSlot(slot) {
        const stats = computeTandemStats(slot.matches, slot.user, slot.ign, slot.roleFilter, slot.matchType);
        slot.stats = stats;
        applyComputedStatsToDom(stats, {
            allCountEl: slot.allCountEl,
            leadCountEl: slot.leadCountEl,
            wingCountEl: slot.wingCountEl,
            filteredCountEl: slot.filteredCountEl,
            recordLabelEl: slot.recordLabelEl,
            filteredRecordEl: slot.filteredRecordEl,
            filteredCompletionsEl: slot.filteredCompletionsEl,
            filteredTimesEl: slot.filteredTimesEl,
            splitEls: slot.splitEls,
            timestampEls: slot.timestampEls,
            overworldEls: slot.overworldEls,
            bastionEls: slot.bastionEls,
            matchesMetaEl: slot.matchesMetaEl,
            matchesBodyEl: slot.matchesBodyEl,
            onSelectPlayer: function(name) {
                slot.ign = name;
                slot.nameInput.placeholder = name;
                updateUrl();
                loadVersusSlot(slot);
            }
        });
    }

    function renderVersusDiffs() {
        const s1 = versusSlots[0] && versusSlots[0].stats;
        const s2 = versusSlots[1] && versusSlots[1].stats;
        if (!s1 || !s2) return;

        for (const key of SPLIT_KEYS) {
            const a1 = avgOf(s1.splits[key]);
            const a2 = avgOf(s2.splits[key]);
            setDiffBadge(versusSlots[0].splitDiffEls[key], a1, a2);
            setDiffBadge(versusSlots[1].splitDiffEls[key], a2, a1);
        }

        setDiffBadge(versusSlots[0].splitDiffEls.completion, s1.completionAvgMs, s2.completionAvgMs);
        setDiffBadge(versusSlots[1].splitDiffEls.completion, s2.completionAvgMs, s1.completionAvgMs);

        for (const key of TIMESTAMP_KEYS) {
            const a1 = avgOf(s1.timestamps[key]);
            const a2 = avgOf(s2.timestamps[key]);
            setDiffBadge(versusSlots[0].timestampDiffEls[key], a1, a2);
            setDiffBadge(versusSlots[1].timestampDiffEls[key], a2, a1);
        }
        const c1 = avgOf(s1.timestamps.completions);
        const c2 = avgOf(s2.timestamps.completions);
        setDiffBadge(versusSlots[0].timestampDiffEls.avgCompletion, c1, c2);
        setDiffBadge(versusSlots[1].timestampDiffEls.avgCompletion, c2, c1);

        for (const key of OVERWORLD_KEYS) {
            const a1 = avgOf(s1.overworlds[key]);
            const a2 = avgOf(s2.overworlds[key]);
            setDiffBadge(versusSlots[0].overworldDiffEls[key], a1, a2);
            setDiffBadge(versusSlots[1].overworldDiffEls[key], a2, a1);
        }

        for (const key of BASTION_KEYS) {
            const a1 = avgOf(s1.bastions[key]);
            const a2 = avgOf(s2.bastions[key]);
            setDiffBadge(versusSlots[0].bastionDiffEls[key], a1, a2);
            setDiffBadge(versusSlots[1].bastionDiffEls[key], a2, a1);
        }
    }

    function avgOf(pair) {
        if (!pair || !pair[1]) return null;
        return pair[0] / pair[1];
    }

    function setDiffBadge(el, mine, theirs) {
        if (!el) return;
        el.className = "tandemDiff";
        if (mine == null || theirs == null || !Number.isFinite(mine) || !Number.isFinite(theirs)) {
            el.textContent = "";
            return;
        }
        const diff = mine - theirs;
        const absRounded = Math.round(Math.abs(diff) / 1000) * 1000;
        if (absRounded === 0) {
            el.classList.add("isEven");
            el.textContent = "(00:00)";
        } else if (diff < 0) {
            el.classList.add("isBetter");
            el.textContent = "(-" + formatMs(Math.abs(diff)) + ")";
        } else {
            el.classList.add("isWorse");
            el.textContent = "(+" + formatMs(diff) + ")";
        }
    }

    function updateVersusTitle() {
        const p1 = versusSlots[0] ? versusSlots[0].ign : "";
        const p2 = versusSlots[1] ? versusSlots[1].ign : "";
        if (p1 && p2) pageTitle.textContent = p1 + " vs " + p2 + " | Tandem";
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
        url.search = "";
        url.searchParams.set("view", "tandem");

        if (isVersusMode && versusSlots.length === 2) {
            const s1 = versusSlots[0];
            const s2 = versusSlots[1];
            url.searchParams.set("versus", "1");
            url.searchParams.set("p1", s1.ign);
            url.searchParams.set("p2", s2.ign);
            url.searchParams.set("type1", s1.matchType);
            url.searchParams.set("role1", s1.roleFilter);
            url.searchParams.set("count1", String(s1.matchCount));
            url.searchParams.set("type2", s2.matchType);
            url.searchParams.set("role2", s2.roleFilter);
            url.searchParams.set("count2", String(s2.matchCount));
        } else {
            if (currentIgn) url.searchParams.set("player", currentIgn);
            url.searchParams.set("type", matchType);
            url.searchParams.set("role", roleFilter);
            url.searchParams.set("count", String(matchCount));
        }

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

    function escapeAttr(str) {
        return String(str || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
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
