// iPhone shortcuts and automations the Hub uses, with build steps.
// The Hub shows these in Data > iPhone setup, with {HUB} filled in with its own address.
// SHORTCUTS.md is generated from this file: node tools/build-shortcuts-md.js
// Ready-made .shortcut files with the same logic: python3 tools/build-shortcuts.py, signed on a Mac with shortcuts/sign-all.sh.
// Markup in steps: **bold** for action names, `code` for text to type.
//
// Log format: every shortcut writes lines to iCloud Drive/Shortcuts/Hub/pending.csv as
//   time,event,app,value      e.g. 2026-12-10T21:42:05-05:00,close,instagram,
// Hub Gate and Hub Sync send those lines to the Hub (#ingest=...) and move them to Hub/hub-log.csv.
window.HUB_SHORTCUTS = {
  // The fast way: ready-made files, signed on your Mac. Automations still have to be made on the iPhone.
  files: [
    'On your Mac, get the Hub\'s files: `git clone https://github.com/srsalzer/anti-doom-hub`, or download them from GitHub.',
    'In Terminal, in that folder, run `bash shortcuts/sign-all.sh`. It signs each shortcut with your Apple account and opens it in Shortcuts.',
    'Click **Add Shortcut** for each one. When it asks for your Hub\'s address, paste `{HUB}`. If a shortcut with that name already exists, choose **Replace**.',
    'They sync to your iPhone through iCloud. Still do step 1 below (the Hub folder), then make the automations at the bottom.'
  ],
  setup: [
    'In the **Files** app, open iCloud Drive › Shortcuts and make a folder named `Hub`. Inside it, make a folder named `backups`.',
    'Build the shortcuts below in order. Name each one exactly as shown, with the space (`Hub Log`, not `HubLog`). The Hub runs them by name.',
    'When an action uses **Shortcut Input**, iOS adds a **Receive** line at the top. Set it to receive **Text**, and set If there\'s no input to **Continue**.',
    'On every **Run Shortcut** action, turn **Show While Running** off.',
    'The first time each one runs, iOS asks to read and write the Hub folder and to open the Hub\'s site. Tap **Always Allow**.'
  ],
  list: [
    { id:'log', name:'Hub Log', type:'shortcut', core:true,
      what:'Writes one line to Hub/pending.csv. Every other shortcut and automation uses it. This is how what happens on your iPhone reaches the Hub.',
      input:'Text like open|instagram|gate (event|app|value)',
      steps:[
        '**Format Date**: Current Date. Date Format **ISO 8601**, Include ISO 8601 Time **on**.',
        '**Replace Text**: find `|`, replace with `,`, in **Shortcut Input**.',
        '**Text**: `[Formatted Date],[Updated Text]` (insert both variables with a comma between).',
        '**Append to Text File**: append Text to file path `Hub/pending.csv`. **Make New Line** on.'
      ] },

    { id:'gate', name:'Hub Gate', type:'shortcut', core:true,
      what:'Stands in front of your covered apps. During a pass it lets the app open. Otherwise it sends you to the Hub, along with your latest log lines and the check-in question.',
      input:'The app id, for example instagram (the automation sends it)',
      steps:[
        '**Text**: `{HUB}` (your Hub\'s address).',
        '**Set Variable**: name it `App`, value **Shortcut Input**.',
        '**Get File from Folder**: folder **Shortcuts**, path `Hub/pass-[App].txt`. **Error If Not Found** off.',
        '**If** File **has any value**: **Get Text from Input** File. **Format Date** Current Date, Custom format `yyyyMMddHHmmss`. **Calculate** Text **−** Formatted Date. **If** Calculation Result **is greater than** `0` (the pass is still running): **Run Shortcut** Hub Log with Text `open|[App]|pass`, then **Stop This Shortcut**. **End If**. **End If**.',
        '**Run Shortcut** Hub Log with Text `open|[App]|gate`.',
        '**Text**: `[Text from step 1]?from=[App]`, then **Set Variable** `Link` to it.',
        '**Get File from Folder**: `Hub/q-[App].txt`, Error If Not Found off. **If** File **has any value**: **URL Encode** File, **Text** `[Link]&checkin=1&q=[URL Encoded Text]`, **Set Variable** `Link`, **Delete Files** File (Confirm Before Deleting off). **End If**.',
        '**Get File from Folder**: `Hub/pending.csv`, Error If Not Found off. **If** File **has any value**: **Append to Text File** File to `Hub/hub-log.csv` (Make New Line on), **URL Encode** File, **Text** `[Link]#ingest=[URL Encoded Text]`, **Set Variable** `Link`, **Delete Files** File (Confirm off). **End If**.',
        '**Open URLs**: Link.'
      ] },

    { id:'pass', name:'Hub Pass', type:'shortcut', core:true,
      what:'The Hub runs it when you take a pass. It saves when the pass ends, starts a timer, opens the app, and writes the next check-in question.',
      input:'Sent by the Hub: app|minutes|context',
      steps:[
        '**Split Text**: Shortcut Input, by Custom `|`.',
        '**Get Item from List**: First Item, then **Set Variable** `App`.',
        '**Get Item from List**: Item At Index `2` (from Split Text), then **Set Variable** `Minutes`.',
        '**Get Item from List**: Last Item (from Split Text), then **Set Variable** `Context`.',
        '**Adjust Date**: Add [Minutes] **minutes** to Current Date. Then **Format Date** it with Custom format `yyyyMMddHHmmss`.',
        '**Save File**: Formatted Date to **Shortcuts**, Ask Where to Save off, Subpath `Hub/pass-[App].txt`, **Overwrite If File Exists** on.',
        '**Run Shortcut** Hub Log with Text `pass|[App]|[Minutes]`.',
        '**Start Timer**: [Minutes] minutes.',
        '**Dictionary**: `instagram` → `instagram://`, `youtube` → `youtube://`. Add a row for each covered app.',
        '**Get Dictionary Value**: key [App] in Dictionary. **If** it **has any value**: **Open URLs** with it. **Otherwise**: **Show Notification** `Open [App] yourself.` **End If**.',
        'Optional, needs Apple Intelligence, and last so a failure can\'t block the pass: **Use Model** (On-Device) with the prompt `You help someone scroll less. Their context (goal; top moves; book; next exam; days left; tone): [Context]. Write one question under 18 words to ask when they come back from [App] after [Minutes] minutes. Match the tone. Reply with the question only.` Then **Save File** the Response to `Hub/q-[App].txt`, Overwrite on.'
      ] },

    { id:'timer', name:'Hub Timer', type:'shortcut',
      what:'Runs a focus timer for study, reading and other moves, and logs it.',
      input:'Sent by the Hub: minutes|label, for example 25|Study block',
      steps:[
        '**Split Text**: Shortcut Input, by Custom `|`.',
        '**Get Item from List**: First Item, **Set Variable** `Minutes`. Then Last Item, **Set Variable** `Label`.',
        '**Run Shortcut** Hub Log with Text `timer|[Label]|[Minutes]`.',
        '**Start Timer**: [Minutes] minutes.',
        'Optional: **Set Focus**: turn **Do Not Disturb** on, Until **Time**, set to Current Date plus [Minutes] minutes (use **Adjust Date**).'
      ] },

    { id:'open', name:'Hub Open', type:'shortcut',
      what:'Opens the app behind a move, like Notes or Books, and logs it. Messages and Claude open by direct link and skip this.',
      input:'An app name from your moves, for example Notes',
      steps:[
        '**Dictionary**: `Notes` → `mobilenotes://`, `Books` → `ibooks://`, `Music` → `music://`, `Calendar` → `calshow://`, `Spotify` → `spotify://`, `Kindle` → `kindle://`. Add your own.',
        '**Get Dictionary Value**: key Shortcut Input.',
        '**If** Dictionary Value **has any value**: **Open URLs** Dictionary Value. **Otherwise**: **Show Notification** `Add [Shortcut Input] to the Hub Open dictionary.` **End If**.',
        '**Run Shortcut** Hub Log with Text `move|[Shortcut Input]|open`.'
      ] },

    { id:'pick', name:'Hub Pick', type:'shortcut',
      what:'Asks Apple\'s on-device model for a book or movie and brings the answer back to the Hub.',
      input:'A prompt the Hub writes',
      steps:[
        '**Use Model**: On-Device (Private Cloud Compute also works), prompt **Shortcut Input**, Follow Up off.',
        '**URL Encode**: Response.',
        '**Open URLs**: `{HUB}?pick=[URL Encoded Text]`.'
      ] },

    { id:'sync', name:'Hub Sync', type:'shortcut',
      what:'Sends waiting log lines to the Hub and opens the Data tab. Add it to your Home Screen, or to Back Tap (Settings › Accessibility › Touch › Back Tap).',
      input:'None',
      steps:[
        '**Get File from Folder**: `Hub/pending.csv`, Error If Not Found off.',
        '**If** File **has any value**: **Append to Text File** File to `Hub/hub-log.csv` (Make New Line on), **URL Encode** File, **Delete Files** File (Confirm off), **Open URLs** `{HUB}?synced=1&tab=data#ingest=[URL Encoded Text]`.',
        '**Otherwise**: **Open URLs** `{HUB}?synced=1&tab=data`. **End If**.'
      ] },

    { id:'backup', name:'Hub Backup', type:'shortcut',
      what:'Saves a full backup of your Hub data to iCloud Drive/Shortcuts/Hub/backups, with no file picker.',
      input:'The Hub sends your data. Run on its own, it opens the Hub\'s backup screen.',
      steps:[
        '**If** Shortcut Input **has any value**:',
        '**Format Date**: Current Date, Custom format `yyyy-MM-dd`.',
        '**Save File**: Shortcut Input to **Shortcuts**, Ask Where to Save off, Subpath `Hub/backups/hub-backup-[Formatted Date].json`, Overwrite on.',
        '**Open URLs**: `{HUB}?backedup=1`.',
        '**Otherwise**: **Open URLs** `{HUB}?backup=1`. **End If**.'
      ] },

    { id:'honcho', name:'Hub Honcho', type:'shortcut',
      what:'Head Honcho\'s on-device brain. The Hub sends your question with a short summary of your data. Apple\'s on-device model answers, and the answer comes back to the Hub. Nothing leaves your phone. Run it on its own, or say "Hub Honcho" to Siri, to ask by voice.',
      input:'Sent by the Hub: a prompt. With no input, it asks you for a question.',
      steps:[
        '**If** Shortcut Input **has any value**:',
        '**Use Model**: On-Device, prompt **Shortcut Input**, Follow Up off.',
        '**URL Encode**: Response. **Open URLs**: `{HUB}?tab=honcho#honcho=[URL Encoded Text]`.',
        '**Otherwise**: **Ask for Input** (Text) `What do you want to ask Head Honcho?`. **URL Encode** Provided Input. **Open URLs**: `{HUB}?tab=honcho&ask=[URL Encoded Text]`. **End If**.'
      ] },

    { id:'a-gate', name:'Gate automation', type:'automation', core:true,
      what:'Runs Hub Gate every time a covered app opens. Make one for each covered app.',
      steps:[
        'Shortcuts › **Automation** › **+** › **App**. Choose Instagram. Check **Is Opened** only. Pick **Run Immediately** and turn Notify When Run off.',
        'Actions: **Text** `instagram`, then **Run Shortcut** Hub Gate with Text as input.',
        'Repeat for YouTube (`youtube`) and each covered app. The text must match the app\'s id in Insights › Covered apps.'
      ] },

    { id:'a-close', name:'Close automation', type:'automation',
      what:'Logs when you leave a covered app, so the Hub counts real minutes instead of estimating from passes. Make one for each covered app.',
      steps:[
        '**Automation** › **+** › **App**. Choose Instagram. Check **Is Closed** only. Run Immediately, Notify When Run off.',
        'Actions: **Text** `close|instagram|`, then **Run Shortcut** Hub Log with Text as input.',
        'Repeat for each covered app, with its own id.'
      ] },

    { id:'a-winddown', name:'Wind-down automation', type:'automation',
      what:'Starts your night routine: Sleep Focus on, a reminder, and a wind-down screen in the Hub.',
      steps:[
        '**Automation** › **+** › **Time of Day**. Pick your wind-down time ({WINDDOWN} by default), Daily, Run Immediately.',
        '**Set Focus**: turn **Sleep** on until 7:00 AM (or Do Not Disturb).',
        '**Run Shortcut** Hub Log with Text `winddown||`.',
        '**Show Notification**: `Wind-down time. Phone on the charger, book in hand.`',
        'Optional: **Open URLs** `{HUB}?winddown=1`. This only opens when the phone is unlocked. The Hub shows its wind-down card either way.'
      ] },

    { id:'a-backup', name:'Weekly backup automation', type:'automation',
      what:'Once a week, opens the Hub\'s backup screen. One tap saves to iCloud Drive.',
      steps:[
        '**Automation** › **+** › **Time of Day**. Sunday, 8:00 PM, Weekly, Run Immediately.',
        '**Run Shortcut** Hub Backup, with no input.'
      ] },

    { id:'a-nudge', name:'Risk-hour nudge automation', type:'automation',
      what:'A heads-up just before the hour you usually start scrolling. Data › When you scroll shows your time.',
      steps:[
        '**Automation** › **+** › **Time of Day**. Set it 15 minutes before your risky hour ({RISK}). Daily, Run Immediately.',
        '**Show Notification**: `Your scroll hour starts soon. Pick a better move first.`',
        '**Run Shortcut** Hub Log with Text `nudge||`.'
      ] }
  ]
};
