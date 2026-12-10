# iPhone shortcuts for the Anti-Doom Hub

<!-- Generated from shortcuts.js by tools/build-shortcuts-md.js. Edit shortcuts.js, then rerun. -->

The same guide is inside the Hub, under **Data › iPhone setup**. There, `https://YOUR-HUB-ADDRESS/` is already filled in with your Hub's real address, and a green dot shows each shortcut once it has worked.

## How the pieces fit

- **Hub Gate** runs when Instagram or YouTube opens. During a pass it lets the app open. Otherwise it sends you to the Hub.
- **Hub Pass** runs when you take a pass in the Hub. It saves when the pass ends, starts a timer and opens the app.
- **Hub Log** writes one line per event to `iCloud Drive/Shortcuts/Hub/pending.csv`, in the form `time,event,app,value`.
- **Hub Gate** and **Hub Sync** send those lines to the Hub and move them to `Hub/hub-log.csv`, which is your permanent log in Files.
- The **Close automation** logs when you leave an app, so the Hub counts real minutes instead of estimates.
- Everything stays on your phone: Safari storage plus your own iCloud Drive.

## First, once

1. In the **Files** app, open iCloud Drive › Shortcuts and make a folder named `Hub`. Inside it, make a folder named `backups`.
2. Build the shortcuts below in order. Name each one exactly as shown, with the space (`Hub Log`, not `HubLog`). The Hub runs them by name.
3. When an action uses **Shortcut Input**, iOS adds a **Receive** line at the top. Set it to receive **Text**, and set If there's no input to **Continue**.
4. On every **Run Shortcut** action, turn **Show While Running** off.
5. The first time each one runs, iOS asks to read and write the Hub folder and to open the Hub's site. Tap **Always Allow**.

## Shortcuts

### Hub Log (needed)

Writes one line to Hub/pending.csv. Every other shortcut and automation uses it. This is how what happens on your iPhone reaches the Hub.

**Input:** Text like open|instagram|gate (event|app|value)

1. **Format Date**: Current Date. Date Format **ISO 8601**, Include ISO 8601 Time **on**.
2. **Replace Text**: find `|`, replace with `,`, in **Shortcut Input**.
3. **Text**: `[Formatted Date],[Updated Text]` (insert both variables with a comma between).
4. **Append to Text File**: append Text to file path `Hub/pending.csv`. **Make New Line** on.

### Hub Gate (needed)

Stands in front of your covered apps. During a pass it lets the app open. Otherwise it sends you to the Hub, along with your latest log lines and the check-in question.

**Input:** The app id, for example instagram (the automation sends it)

1. **Set Variable**: name it `App`, value **Shortcut Input**.
2. **Get File from Folder**: folder **Shortcuts**, path `Hub/pass-[App].txt`. **Error If Not Found** off.
3. **Get Dates from Input**: File.
4. **If** Dates **is after** Current Date: **Run Shortcut** Hub Log with Text `open|[App]|pass`, then **Stop This Shortcut**. **End If**.
5. **Run Shortcut** Hub Log with Text `open|[App]|gate`.
6. **Text**: `https://YOUR-HUB-ADDRESS/?from=[App]`, then **Set Variable** `Link` to it.
7. **Get File from Folder**: `Hub/q-[App].txt`, Error If Not Found off. **If** File **has any value**: **URL Encode** File, **Text** `[Link]&checkin=1&q=[URL Encoded Text]`, **Set Variable** `Link`, **Delete Files** File (Confirm Before Deleting off). **End If**.
8. **Get File from Folder**: `Hub/pending.csv`, Error If Not Found off. **If** File **has any value**: **Append to Text File** File to `Hub/hub-log.csv` (Make New Line on), **URL Encode** File, **Text** `[Link]#ingest=[URL Encoded Text]`, **Set Variable** `Link`, **Delete Files** File (Confirm off). **End If**.
9. **Open URLs**: Link.

### Hub Pass (needed)

The Hub runs it when you take a pass. It saves when the pass ends, starts a timer, writes the next check-in question, and opens the app.

**Input:** Sent by the Hub: app|minutes|context

1. **Split Text**: Shortcut Input, by Custom `|`.
2. **Get Item from List**: First Item, then **Set Variable** `App`.
3. **Get Item from List**: Item At Index `2` (from Split Text), then **Set Variable** `Minutes`.
4. **Get Item from List**: Last Item (from Split Text), then **Set Variable** `Context`.
5. **Adjust Date**: Add [Minutes] **minutes** to Current Date. Then **Format Date** it as ISO 8601 with time.
6. **Save File**: Formatted Date to **Shortcuts**, Ask Where to Save off, Subpath `Hub/pass-[App].txt`, **Overwrite If File Exists** on.
7. **Run Shortcut** Hub Log with Text `pass|[App]|[Minutes]`.
8. Optional, needs Apple Intelligence: **Use Model** (On-Device) with the prompt `You help someone scroll less. Their context (goal; top moves; book; next exam; days left; tone): [Context]. Write one question under 18 words to ask when they come back from [App] after [Minutes] minutes. Match the tone. Reply with the question only.` Then **Save File** the Response to `Hub/q-[App].txt`, Overwrite on.
9. **Start Timer**: [Minutes] minutes.
10. **Dictionary**: `instagram` → `instagram://`, `youtube` → `youtube://`. Add a row for each covered app.
11. **Get Dictionary Value**: key [App] in Dictionary, then **Open URLs** with it.

### Hub Timer

Runs a focus timer for study, reading and other moves, and logs it.

**Input:** Sent by the Hub: minutes|label, for example 25|Study block

1. **Split Text**: Shortcut Input, by Custom `|`.
2. **Get Item from List**: First Item, **Set Variable** `Minutes`. Then Last Item, **Set Variable** `Label`.
3. **Run Shortcut** Hub Log with Text `timer|[Label]|[Minutes]`.
4. **Start Timer**: [Minutes] minutes.
5. Optional: **Set Focus**: turn **Do Not Disturb** on, Until **Time**, set to Current Date plus [Minutes] minutes (use **Adjust Date**).

### Hub Open

Opens the app behind a move, like Notes or Books, and logs it. Messages and Claude open by direct link and skip this.

**Input:** An app name from your moves, for example Notes

1. **Dictionary**: `Notes` → `mobilenotes://`, `Books` → `ibooks://`, `Music` → `music://`, `Calendar` → `calshow://`, `Spotify` → `spotify://`, `Kindle` → `kindle://`. Add your own.
2. **Get Dictionary Value**: key Shortcut Input.
3. **If** Dictionary Value **has any value**: **Open URLs** Dictionary Value. **Otherwise**: **Show Notification** `Add [Shortcut Input] to the Hub Open dictionary.` **End If**.
4. **Run Shortcut** Hub Log with Text `move|[Shortcut Input]|open`.

### Hub Pick

Asks Apple's on-device model for a book or movie and brings the answer back to the Hub.

**Input:** A prompt the Hub writes

1. **Use Model**: On-Device (Private Cloud Compute also works), prompt **Shortcut Input**, Follow Up off.
2. **URL Encode**: Response.
3. **Open URLs**: `https://YOUR-HUB-ADDRESS/?pick=[URL Encoded Text]`.

### Hub Sync

Sends waiting log lines to the Hub and opens the Data tab. Add it to your Home Screen, or to Back Tap (Settings › Accessibility › Touch › Back Tap).

**Input:** None

1. **Get File from Folder**: `Hub/pending.csv`, Error If Not Found off.
2. **If** File **has any value**: **Append to Text File** File to `Hub/hub-log.csv` (Make New Line on), **URL Encode** File, **Delete Files** File (Confirm off), **Open URLs** `https://YOUR-HUB-ADDRESS/?synced=1&tab=data#ingest=[URL Encoded Text]`.
3. **Otherwise**: **Open URLs** `https://YOUR-HUB-ADDRESS/?synced=1&tab=data`. **End If**.

### Hub Backup

Saves a full backup of your Hub data to iCloud Drive/Shortcuts/Hub/backups, with no file picker.

**Input:** The Hub sends your data. Run on its own, it opens the Hub's backup screen.

1. **If** Shortcut Input **has any value**:
2. **Format Date**: Current Date, Custom format `yyyy-MM-dd`.
3. **Save File**: Shortcut Input to **Shortcuts**, Ask Where to Save off, Subpath `Hub/backups/hub-backup-[Formatted Date].json`, Overwrite on.
4. **Open URLs**: `https://YOUR-HUB-ADDRESS/?backedup=1`.
5. **Otherwise**: **Open URLs** `https://YOUR-HUB-ADDRESS/?backup=1`. **End If**.

## Automations

### Gate automation (needed)

Runs Hub Gate every time a covered app opens. Make one for each covered app.

1. Shortcuts › **Automation** › **+** › **App**. Choose Instagram. Check **Is Opened** only. Pick **Run Immediately** and turn Notify When Run off.
2. Actions: **Text** `instagram`, then **Run Shortcut** Hub Gate with Text as input.
3. Repeat for YouTube (`youtube`) and each covered app. The text must match the app's id in Insights › Covered apps.

### Close automation

Logs when you leave a covered app, so the Hub counts real minutes instead of estimating from passes. Make one for each covered app.

1. **Automation** › **+** › **App**. Choose Instagram. Check **Is Closed** only. Run Immediately, Notify When Run off.
2. Actions: **Text** `close|instagram|`, then **Run Shortcut** Hub Log with Text as input.
3. Repeat for each covered app, with its own id.

### Wind-down automation

Starts your night routine: Sleep Focus on, a reminder, and a wind-down screen in the Hub.

1. **Automation** › **+** › **Time of Day**. Pick your wind-down time (11:00 PM by default), Daily, Run Immediately.
2. **Set Focus**: turn **Sleep** on until 7:00 AM (or Do Not Disturb).
3. **Run Shortcut** Hub Log with Text `winddown||`.
4. **Show Notification**: `Wind-down time. Phone on the charger, book in hand.`
5. Optional: **Open URLs** `https://YOUR-HUB-ADDRESS/?winddown=1`. This only opens when the phone is unlocked. The Hub shows its wind-down card either way.

### Weekly backup automation

Once a week, opens the Hub's backup screen. One tap saves to iCloud Drive.

1. **Automation** › **+** › **Time of Day**. Sunday, 8:00 PM, Weekly, Run Immediately.
2. **Run Shortcut** Hub Backup, with no input.

### Risk-hour nudge automation

A heads-up just before the hour you usually start scrolling. Data › When you scroll shows your time.

1. **Automation** › **+** › **Time of Day**. Set it 15 minutes before your risky hour (see Data › When you scroll). Daily, Run Immediately.
2. **Show Notification**: `Your scroll hour starts soon. Pick a better move first.`
3. **Run Shortcut** Hub Log with Text `nudge||`.

## Log events

| event | app column | value | written by |
|---|---|---|---|
| `open` | app id | `gate` or `pass` | Hub Gate |
| `close` | app id | | Close automation |
| `pass` | app id | minutes | Hub Pass |
| `timer` | label | minutes | Hub Timer |
| `move` | app name | `open` | Hub Open |
| `winddown` | | | Wind-down automation |
| `nudge` | | | Risk-hour nudge automation |

You can also import `Hub/hub-log.csv`, a Hub CSV export, or any CSV with a time column and an app column from **Data › Files and backups › Import file**. A CSV with app and minutes columns but no event column counts each row as time spent in that app.
