// VERSÃO FINAL E ESTÁVEL - ESTRUTURA CORRIGIDA
document.addEventListener('DOMContentLoaded', () => {

    let blindStructure = [ { sb: 200, bb: 400, ante: 400, time: 900 }, { sb: 300, bb: 600, ante: 600, time: 900 }, { sb: 400, bb: 800, ante: 800, time: 900 }, { sb: 500, bb: 1000, ante: 1000, time: 900 }, { sb: 600, bb: 1200, ante: 1200, time: 900 }, { sb: 800, bb: 1600, ante: 1600, time: 900 }, { sb: 1000, bb: 2000, ante: 2000, time: 900 }, { type: 'break', time: 1800 }, { sb: 1000, bb: 3000, ante: 3000, time: 900 }, { sb: 2000, bb: 4000, ante: 4000, time: 900 }, { sb: 3000, bb: 6000, ante: 6000, time: 900 }, { sb: 4000, bb: 8000, ante: 8000, time: 900 }, { sb: 5000, bb: 10000, ante: 10000, time: 900 }, { sb: 6000, bb: 12000, ante: 12000, time: 900 }, { sb: 10000, bb: 20000, ante: 20000, time: 720 }, { sb: 15000, bb: 30000, ante: 30000, time: 720 }, { sb: 20000, bb: 40000, ante: 40000, time: 720 }, { sb: 25000, bb: 50000, ante: 50000, time: 720 }, { sb: 30000, bb: 60000, ante: 60000, time: 720 }, { sb: 40000, bb: 80000, ante: 80000, time: 720 }, { sb: 50000, bb: 100000, ante: 100000, time: 720 }, { sb: 60000, bb: 120000, ante: 120000, time: 720 }, ];
    let players = [], eliminatedPlayers = [], finalRanking = [], prizeStructure = [];
    let currentLevelIndex = 0, timeLeft, timerInterval, gameStartTime, durationInterval, isPaused = true, lastAction = null, tempBlindStructure = [], isGameOver = false;
    let stageNumber = '';
    
    const dom = {
        clearHistoryBtn: document.getElementById('clear-history-btn'), historyBtn: document.getElementById('history-btn'), historyModal: document.getElementById('history-modal'), closeHistoryModalBtn: document.querySelector('#history-modal .close-btn'), historyContent: document.getElementById('history-content'), sidebar: document.getElementById('sidebar'), finalRankingTitle: document.getElementById('final-ranking-title'), finalPrizeList: document.getElementById('final-prize-list'), finalRankingList: document.getElementById('final-ranking-list'), levelTitle: document.getElementById('level-title'), timer: document.getElementById('timer'), currentBlinds: document.getElementById('current-blinds'), nextBlinds: document.getElementById('next-blinds'), playerList: document.getElementById('player-list'), eliminatedList: document.getElementById('eliminated-list'), playerPanelTitle: document.getElementById('player-panel-title'), playPauseBtn: document.getElementById('play-pause-btn'), manageGameBtn: document.getElementById('manage-game-btn'), manageGameModal: document.getElementById('manage-game-modal'), closeGameModalBtn: document.querySelector('#manage-game-modal .close-btn'), saveGameBtn: document.getElementById('save-game-btn'), playerNamesTextarea: document.getElementById('player-names'), stageNumberInput: document.getElementById('stage-number'), startTime: document.getElementById('start-time'), durationTime: document.getElementById('duration-time'), stageDisplay: document.getElementById('stage-display'), undoBtn: document.getElementById('undo-action-btn'), restartBtn: document.getElementById('restart-game-btn'), prevLevelBtn: document.getElementById('prev-level-btn'), nextLevelBtn: document.getElementById('next-level-btn'), manageBlindsBtn: document.getElementById('manage-blinds-btn'), manageBlindsModal: document.getElementById('manage-blinds-modal'), closeBlindsModalBtn: document.querySelector('#manage-blinds-modal .close-btn'), blindsEditorContainer: document.getElementById('blinds-editor-container'), addLevelBtn: document.getElementById('add-level-btn'), addBreakBtn: document.getElementById('add-break-btn'), saveBlindsBtn: document.getElementById('save-blinds-btn'), managePrizesBtn: document.getElementById('manage-prizes-btn'), managePrizesModal: document.getElementById('manage-prizes-modal'), closePrizesModalBtn: document.querySelector('#manage-prizes-modal .close-btn'), savePrizesBtn: document.getElementById('save-prizes-btn')
    };

    function formatTime(s) { const min = Math.floor(s / 60); const sec = s % 60; return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`; }
    function parseTimeToSeconds(t) { const p = t.split(':'); if (p.length !== 2) return 0; return (parseInt(p[0], 10) * 60) + parseInt(p[1], 10) || 0; }
    function formatClock(d) { const h = String(d.getHours()).padStart(2, '0'), m = String(d.getMinutes()).padStart(2, '0'), s = String(d.getSeconds()).padStart(2, '0'); return `${h}:${m}:${s}`; }
    function playWarningSound() { const sound = new Audio('warning_alarm.mp3'); sound.play().catch(e => console.error("Erro ao tocar som de aviso:", e)); }
    function playEliminationSound() { const sound = new Audio('elimination_sound.mp3'); sound.play().catch(e => console.error("Erro ao tocar som de eliminação:", e)); }

    function updateDisplay() {
        if (currentLevelIndex >= blindStructure.length) return;
        const level = blindStructure[currentLevelIndex];
        const nextLevel = blindStructure[currentLevelIndex + 1];
        if (level.type === 'break') {
            dom.levelTitle.textContent = "INTERVALO";
            dom.currentBlinds.innerHTML = "Aproveite a pausa!";
            dom.timer.style.color = 'var(--ante-color)';
        } else {
            const levelNumber = currentLevelIndex + 1 - blindStructure.filter((lvl, i) => lvl.type === 'break' && i < currentLevelIndex).length;
            dom.levelTitle.textContent = `NÍVEL ${levelNumber}`;
            dom.currentBlinds.innerHTML = `BLINDS: <span class="blind-value">${level.sb} / ${level.bb}</span> | ANTE: <span class="ante-value">${level.ante}</span>`;
            dom.timer.style.color = 'var(--text-color)';
        }
        if (nextLevel) {
            dom.nextBlinds.innerHTML = nextLevel.type === 'break' ? `PRÓXIMO NÍVEL: INTERVALO` : `PRÓXIMA BLIND: <span class="blind-value">${nextLevel.sb} / ${nextLevel.bb}</span> | ANTE: <span class="ante-value">${nextLevel.ante}</span>`;
        } else {
            dom.nextBlinds.textContent = "ÚLTIMO NÍVEL DA ESTRUTURA";
        }
        dom.timer.textContent = formatTime(timeLeft);
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (!isPaused) {
                if (timeLeft > 0) {
                    timeLeft--;
                    if (timeLeft === 30) { playWarningSound(); }
                } else {
                    goToNextLevel();
                }
            }
            dom.timer.textContent = formatTime(timeLeft);
        }, 1000);
    }

    function startDurationClock() {
        if (durationInterval) clearInterval(durationInterval);
        gameStartTime = new Date();
        dom.startTime.textContent = formatClock(gameStartTime);
        durationInterval = setInterval(() => {
            const now = new Date();
            const diff = Math.floor((now - gameStartTime) / 1000);
            const h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60), s = diff % 60;
            dom.durationTime.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }, 1000);
    }

    function goToLevel(i) {
        if (i >= 0 && i < blindStructure.length) {
            currentLevelIndex = i;
            timeLeft = blindStructure[currentLevelIndex].time;
            updateDisplay();
        }
    }

    function goToNextLevel() { goToLevel(currentLevelIndex + 1); }
    function goToPrevLevel() { goToLevel(currentLevelIndex - 1); }

    function updateSidebarView() { if (isGameOver) { dom.sidebar.classList.add('game-over'); renderFinalPrizes(); renderFinalRanking(); } else { dom.sidebar.classList.remove('game-over'); } }

    function renderPlayers() {
        dom.playerList.innerHTML = '';
        players.forEach((p, i) => {
            const li = document.createElement('li');
            li.textContent = p;
            const b = document.createElement('button');
            b.textContent = 'X';
            b.className = 'eliminate-btn';
            b.onclick = () => eliminatePlayer(i);
            li.appendChild(b);
            dom.playerList.appendChild(li);
        });
        dom.eliminatedList.innerHTML = '';
        eliminatedPlayers.forEach(p => { const li = document.createElement('li'); li.textContent = p; dom.eliminatedList.appendChild(li); });
        updatePlayerPanelTitle();
    }

    function renderFinalPrizes() {
        dom.finalPrizeList.innerHTML = '';
        prizeStructure.forEach((prize, index) => {
            if (prize && prize.trim() !== '') {
                const li = document.createElement('li');
                const rankText = index === 0 ? '1º Lugar' : `${index + 1}º Lugar`;
                li.innerHTML = `<span class="rank">${rankText}</span> <span class="prize">${prize}</span>`;
                dom.finalPrizeList.appendChild(li);
            }
        });
        document.getElementById('final-prize-panel').style.display = prizeStructure.some(p => p && p.trim() !== '') ? 'block' : 'none';
    }

    function renderFinalRanking() {
        dom.finalRankingList.innerHTML = '';
        for (let i = 1; i <= 10; i++) {
            const finisher = finalRanking.find(p => p.rank === i);
            if (finisher) {
                const li = document.createElement('li');
                const rankText = i === 1 ? '1º Lugar' : `${i}º Lugar`;
                li.innerHTML = `<span class="rank">${rankText}</span> <span class="name">${finisher.name}</span>`;
                dom.finalRankingList.appendChild(li);
            }
        }
        const stage = stageNumber || 'X';
        dom.finalRankingTitle.textContent = `RANKING DA ETAPA ${stage}`;
    }

    function eliminatePlayer(index) {
        const playersBeforeElimination = players.length;
        if (playersBeforeElimination <= 1) return;
        const [eliminatedName] = players.splice(index, 1);
        eliminatedPlayers.unshift(eliminatedName);
        let rankFormed = 0;
        if (playersBeforeElimination <= 10) {
            playEliminationSound();
            rankFormed = playersBeforeElimination;
            if (playersBeforeElimination === 2) {
                finalRanking.push({ rank: 2, name: eliminatedName });
                finalRanking.push({ rank: 1, name: players[0] });
                isGameOver = true;
                updateSidebarView();
                saveGameHistory();
            } else {
                finalRanking.push({ rank: rankFormed, name: eliminatedName });
            }
        }
        finalRanking.sort((a, b) => a.rank - b.rank);
        lastAction = { type: 'eliminate', name: eliminatedName, index: index, rank: rankFormed };
        renderPlayers();
    }

    function undoLastAction() {
        if (!lastAction || lastAction.type !== 'eliminate') return;
        eliminatedPlayers.shift();
        players.splice(lastAction.index, 0, lastAction.name);
        if (lastAction.rank > 0) {
            if (lastAction.rank === 2) {
                finalRanking = finalRanking.filter(p => p.rank > 2);
            } else {
                finalRanking = finalRanking.filter(p => p.rank !== lastAction.rank);
            }
        }
        if (isGameOver) {
            isGameOver = false;
            updateSidebarView();
        }
        lastAction = null;
        renderPlayers();
    }

    function updatePlayerPanelTitle() {
        const c = players.length;
        if (isGameOver) {
            dom.playerPanelTitle.textContent = `1º Lugar: ${players[0]}`;
            return;
        }
        switch (c) {
            case 10: dom.playerPanelTitle.textContent = "BOLHA DA FT"; break;
            case 9: case 8: case 7: dom.playerPanelTitle.textContent = "FINAL TABLE"; break;
            case 6: dom.playerPanelTitle.textContent = "BOLHA DA PREMIAÇÃO"; break;
            case 5: dom.playerPanelTitle.textContent = "5-HANDED"; break;
            case 4: dom.playerPanelTitle.textContent = "4-HANDED"; break;
            case 3: dom.playerPanelTitle.textContent = "3-HANDED"; break;
            case 2: dom.playerPanelTitle.textContent = "HEADS UP"; break;
            default: dom.playerPanelTitle.textContent = `JOGADORES (${c})`;
        }
    }

    function parsePlayerList(t) { return t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('---') && !l.startsWith('🎟️')).map(l => l.replace(/^\d+\s*-\s*/, '').replace(/_/g, '')).filter(n => n.length > 0); }

    function renderBlindsEditor() {
        dom.blindsEditorContainer.innerHTML = `<div class="blind-editor-header"><span>SB</span><span>BB</span><span>Ante</span><span>Tempo (MM:SS)</span><span>Ação</span></div>`;
        tempBlindStructure.forEach((level, index) => {
            const row = document.createElement('div');
            row.className = 'blind-level-row';
            row.dataset.index = index;
            if (level.type === 'break') {
                row.innerHTML = `<input type="text" value="INTERVALO" disabled> <input type="text" value="-" disabled> <input type="text" value="-" disabled> <input type="text" class="level-time" value="${formatTime(level.time)}"> <button class="remove-level-btn">X</button>`;
            } else {
                row.innerHTML = `<input type="number" class="level-sb" value="${level.sb}"> <input type="number" class="level-bb" value="${level.bb}"> <input type="number" class="level-ante" value="${level.ante}"> <input type="text" class="level-time" value="${formatTime(level.time)}"> <button class="remove-level-btn">X</button>`;
            }
            dom.blindsEditorContainer.appendChild(row);
        });
        document.querySelectorAll('.remove-level-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const indexToRemove = parseInt(e.target.closest('.blind-level-row').dataset.index, 10);
                tempBlindStructure.splice(indexToRemove, 1);
                renderBlindsEditor();
            });
        });
    }

    function openBlindsEditor() { tempBlindStructure = JSON.parse(JSON.stringify(blindStructure)); renderBlindsEditor(); dom.manageBlindsModal.style.display = 'flex'; }
    function saveBlinds() { const newStructure = []; const rows = document.querySelectorAll('#blinds-editor-container .blind-level-row'); rows.forEach(row => { const timeInput = row.querySelector('.level-time'); const sbInput = row.querySelector('.level-sb'); if (sbInput) { newStructure.push({ sb: parseInt(sbInput.value, 10) || 0, bb: parseInt(row.querySelector('.level-bb').value, 10) || 0, ante: parseInt(row.querySelector('.level-ante').value, 10) || 0, time: parseTimeToSeconds(timeInput.value) }); } else { newStructure.push({ type: 'break', time: parseTimeToSeconds(timeInput.value) }); } }); blindStructure = newStructure; goToLevel(currentLevelIndex); dom.manageBlindsModal.style.display = 'none'; }
    function resetGame() { isPaused = true; dom.playPauseBtn.textContent = "INICIAR"; clearInterval(timerInterval); clearInterval(durationInterval); gameStartTime = null; currentLevelIndex = 0; players = []; eliminatedPlayers = []; finalRanking = []; prizeStructure = []; stageNumber = ''; isGameOver = false; updateSidebarView(); timeLeft = blindStructure.length > 0 ? blindStructure[0].time : 900; dom.startTime.textContent = '--:--:--'; dom.durationTime.textContent = '00:00:00'; dom.stageDisplay.textContent = 'ETAPA: --'; renderPlayers(); updateDisplay(); }
    function openPrizesModal() { prizeStructure.forEach((prize, index) => { const input = document.getElementById(`prize-${index + 1}`); if (input) input.value = prize; }); dom.managePrizesModal.style.display = 'flex'; }
    function savePrizes() { prizeStructure = Array.from({ length: 6 }, (_, i) => { const input = document.getElementById(`prize-${i + 1}`); return input ? input.value : ''; }); if (isGameOver) { renderFinalPrizes(); } dom.managePrizesModal.style.display = 'none'; }
    function saveGameHistory() { const h = JSON.parse(localStorage.getItem('pokerTournamentHistory')) || []; const n = { stage: stageNumber || 'Avulsa', date: new Date().toLocaleDateString('pt-BR'), ranking: finalRanking }; h.unshift(n); localStorage.setItem('pokerTournamentHistory', JSON.stringify(h)); }
    function openHistoryModal() { const h = JSON.parse(localStorage.getItem('pokerTournamentHistory')) || []; dom.historyContent.innerHTML = ''; if (h.length === 0) { dom.historyContent.innerHTML = '<p>Nenhum histórico de partida salvo ainda.</p>'; } else { h.forEach(g => { const html = `<div class="history-item"><h3>Etapa ${g.stage} - ${g.date}</h3><ol>${g.ranking.map(p => `<li><strong>${p.rank}º Lugar:</strong> ${p.name}</li>`).join('')}</ol></div>`; dom.historyContent.innerHTML += html; }); } dom.historyModal.style.display = 'flex'; }
    function clearHistory() { if (confirm('Você tem certeza que deseja apagar permanentemente todo o histórico de partidas? Esta ação não pode ser desfeita.')) { localStorage.removeItem('pokerTournamentHistory'); openHistoryModal(); } }
    
    // --- FUNÇÃO DE INICIALIZAÇÃO ---
    function init() {
        dom.playPauseBtn.addEventListener('click', () => {
            if (!gameStartTime && players.length > 0) {
                startDurationClock();
            }
            isPaused = !isPaused;
            dom.playPauseBtn.textContent = isPaused ? 'INICIAR' : 'PAUSAR';
        });
        dom.manageGameBtn.addEventListener('click', () => { dom.manageGameModal.style.display = 'flex'; });
        dom.closeGameModalBtn.addEventListener('click', () => { dom.manageGameModal.style.display = 'none'; });
        dom.saveGameBtn.addEventListener('click', () => {
            resetGame();
            players = parsePlayerList(dom.playerNamesTextarea.value);
            stageNumber = dom.stageNumberInput.value;
            dom.stageDisplay.textContent = `ETAPA: ${stageNumber || '--'}`;
            renderPlayers();
            dom.manageGameModal.style.display = 'none';
        });
        dom.undoBtn.addEventListener('click', undoLastAction);
        dom.restartBtn.addEventListener('click', () => { if (confirm('Tem certeza que deseja reiniciar o torneio?')) { resetGame(); } });
        dom.prevLevelBtn.addEventListener('click', goToPrevLevel);
        dom.nextLevelBtn.addEventListener('click', goToNextLevel);
        dom.manageBlindsBtn.addEventListener('click', openBlindsEditor);
        dom.closeBlindsModalBtn.addEventListener('click', () => { dom.manageBlindsModal.style.display = 'none'; });
        dom.saveBlindsBtn.addEventListener('click', saveBlinds);
        dom.addLevelBtn.addEventListener('click', () => { const lastLevel = tempBlindStructure.filter(l => l.type !== 'break').pop() || { bb: 50 }; tempBlindStructure.push({ sb: lastLevel.bb, bb: lastLevel.bb * 2, ante: lastLevel.bb * 2, time: 900 }); renderBlindsEditor(); });
        dom.addBreakBtn.addEventListener('click', () => { tempBlindStructure.push({ type: 'break', time: 600 }); renderBlindsEditor(); });
        dom.managePrizesBtn.addEventListener('click', openPrizesModal);
        dom.closePrizesModalBtn.addEventListener('click', () => { dom.managePrizesModal.style.display = 'none'; });
        dom.savePrizesBtn.addEventListener('click', savePrizes);
        dom.historyBtn.addEventListener('click', openHistoryModal);
        dom.closeHistoryModalBtn.addEventListener('click', () => { dom.historyModal.style.display = 'none'; });
        dom.clearHistoryBtn.addEventListener('click', clearHistory);
        window.onclick = (e) => {
            if (e.target == dom.manageGameModal) dom.manageGameModal.style.display = "none";
            if (e.target == dom.manageBlindsModal) dom.manageBlindsModal.style.display = "none";
            if (e.target == dom.managePrizesModal) dom.managePrizesModal.style.display = "none";
            if (e.target == dom.historyModal) dom.historyModal.style.display = "none";
        };
        
        resetGame();
        startTimer();
    }
    
    init();
});