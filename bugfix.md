# Super Mario Game - Bug Report

## Issues Identified

### 1. **Player Always Jumping State Bug** (High Priority)
**Location:** `game.js:162`
**Issue:** In `updatePlayer()`, `player.jumping` is set to `true` at the start of every frame, which breaks jump logic. The collision detection then sets it to `false` only when on a platform.
**Impact:** Jump mechanics are unreliable; player may not be able to jump consistently.
**Fix:** Remove the initial `player.jumping = true;` assignment and only update it during collision detection.

### 2. **Enemy Collision Detection Incomplete** (High Priority)
**Location:** `game.js:192-210`
**Issue:** The enemy collision code is truncated in the file. The logic for handling player-enemy collisions when jumping on enemies vs. taking damage is incomplete.
**Impact:** Enemy collision behavior is undefined; game may crash or behave unexpectedly.
**Fix:** Complete the enemy collision detection logic with proper damage/bounce handling.

### 3. **Coin Collection Not Resetting** (Medium Priority)
**Location:** `game.js:215-225`
**Issue:** Coins are marked as `collected: true` but never reset when level advances or game restarts.
**Impact:** Coins disappear permanently even after level completion; subsequent playthroughs won't have coins.
**Fix:** Reset coin `collected` state when advancing levels or restarting the game.

### 4. **No Level Progression Mechanism** (Medium Priority)
**Location:** `game.js:240-250`
**Issue:** `checkGoal()` function likely increments level but doesn't reset platforms, enemies, or coins for the new level.
**Impact:** Game doesn't properly advance to new levels with increased difficulty.
**Fix:** Implement proper level reset with adjusted enemy speeds and platform layouts.

### 5. **Missing Game Over State Management** (Medium Priority)
**Location:** `game.js:177`
**Issue:** `endGame()` function is called but not defined in the visible code.
**Impact:** Game may crash when player falls off screen.
**Fix:** Implement `endGame()` function to properly handle game over state.

### 6. **No Input Validation for Pause** (Low Priority)
**Location:** `game.js:35-39`
**Issue:** Pause toggle doesn't prevent rapid toggling or provide visual feedback during pause state transitions.
**Impact:** Rapid pause/unpause can cause frame skipping or visual glitches.
**Fix:** Add debouncing to pause input and ensure smooth state transitions.

### 7. **Canvas Boundary Check Inconsistency** (Low Priority)
**Location:** `game.js:154-155`
**Issue:** Player boundary checks use `canvas.width` but platforms and enemies may extend beyond visible canvas.
**Impact:** Potential visual inconsistencies at screen edges.
**Fix:** Ensure all game objects respect consistent boundary rules.

## Testing Recommendations

- [ ] Test jump mechanics on all platforms
- [ ] Verify enemy collision detection (jumping on vs. touching)
- [ ] Test coin collection and persistence
- [ ] Test level progression and difficulty scaling
- [ ] Test game over and restart functionality
- [ ] Test pause/resume functionality
- [ ] Test boundary conditions at screen edges
