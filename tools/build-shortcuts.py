#!/usr/bin/env python3
"""Builds the Hub's iPhone shortcuts as .shortcut files.

    python3 tools/build-shortcuts.py                 # writes shortcuts/unsigned/*.shortcut
    python3 tools/build-shortcuts.py --check         # rebuilds in memory and checks the files on disk match

The files are unsigned. Apple only imports signed shortcuts, so sign them on a Mac:

    bash shortcuts/sign-all.sh

Each shortcut that opens the Hub asks for your Hub's address when you add it.
Uses only the Python standard library. Builds are reproducible: same input, same bytes.
"""
import os
import plistlib
import sys
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'shortcuts', 'unsigned')
DEFAULT_HUB = 'https://srsalzer.github.io/anti-doom-hub/'
NS = uuid.UUID('6f1b2a8e-3c55-4d1e-9a40-7d2f0c1e5b11')

# Values seen in real Shortcuts exports (iOS 26). Use Model needs iOS 26 / macOS 26.
CLIENT_VERSION = '4033.0.4.3'
COLORS = {'red': 4282601983, 'orange': 4271458815, 'yellow': 4274264319, 'green': 4292093695,
          'teal': 431817727, 'lightblue': 1440408063, 'blue': 463140863, 'darkblue': 946986751,
          'violet': 2071128575, 'purple': 3679049983, 'pink': 3980825855, 'gray': 3031607807}
GLYPHS = {'list': 59445, 'lock': 59770, 'key': 59760, 'stopwatch': 59844, 'star': 59841,
          'filmstrip': 59733, 'syncArrows': 59846, 'archive': 59653, 'chatBubble': 59414}
ANY_INPUT = ['WFAppStoreAppContentItem', 'WFArticleContentItem', 'WFContactContentItem', 'WFDateContentItem',
             'WFEmailAddressContentItem', 'WFFolderContentItem', 'WFGenericFileContentItem', 'WFImageContentItem',
             'WFiTunesProductContentItem', 'WFLocationContentItem', 'WFDCMapsLinkContentItem', 'WFAVAssetContentItem',
             'WFPDFContentItem', 'WFPhoneNumberContentItem', 'WFRichTextContentItem', 'WFSafariWebPageContentItem',
             'WFStringContentItem', 'WFURLContentItem', 'WFNumberContentItem', 'WFDictionaryContentItem']
HUB_QUESTION = "Your Hub's address. Open the Hub, go to Data › iPhone setup, and tap Copy address."

# Condition codes used in If actions.
IS, HAS_ANY, GREATER = 4, 100, 2


# ---------- value helpers ----------
INPUT = {'Type': 'ExtensionInput'}
NOW = {'Type': 'CurrentDate'}


def var(name):
    return {'Type': 'Variable', 'VariableName': name}


class Out:
    """An action's output, usable as a magic variable."""
    def __init__(self, uid, name):
        self.uuid, self.name = uid, name

    def ref(self):
        return {'Type': 'ActionOutput', 'OutputUUID': self.uuid, 'OutputName': self.name}


def ref(x):
    return x.ref() if isinstance(x, Out) else x


def att(x):
    """One variable as a parameter value."""
    return {'Value': ref(x), 'WFSerializationType': 'WFTextTokenAttachment'}


def tok(*parts, always=False):
    """Text with variables in it. Positions count UTF-16 units, like Shortcuts does."""
    s, ranges = '', {}
    for p in parts:
        if isinstance(p, str):
            s += p
        else:
            ranges['{%d, 1}' % (len(s.encode('utf-16-le')) // 2)] = ref(p)
            s += '￼'
    if not ranges and not always:
        return s
    value = {'string': s}
    if ranges:
        value['attachmentsByRange'] = ranges
    return {'Value': value, 'WFSerializationType': 'WFTextTokenString'}


def quantity(magnitude, unit):
    m = att(magnitude) if not isinstance(magnitude, (int, float)) else magnitude
    return {'Value': {'Magnitude': m, 'Unit': unit}, 'WFSerializationType': 'WFQuantityFieldValue'}


# ---------- shortcut builder ----------
class Shortcut:
    def __init__(self, name, glyph, color, what, takes_input=True):
        self.name, self.what, self.takes_input = name, what, takes_input
        self.icon = {'WFWorkflowIconGlyphNumber': GLYPHS[glyph], 'WFWorkflowIconStartColor': COLORS[color]}
        self.actions, self.questions, self.n, self.groups = [], [], 0, []
        self.comment(what + '\n\nMade for the Anti-Doom Hub. Build steps: Data › iPhone setup.')

    def uid(self):
        self.n += 1
        return str(uuid.uuid5(NS, '%s/%d' % (self.name, self.n))).upper()

    def add(self, ident, params=None, out=None):
        p = dict(params or {})
        o = None
        if out:
            o = Out(self.uid(), out)
            p['UUID'] = o.uuid
            p['CustomOutputName'] = out
        self.actions.append({'WFWorkflowActionIdentifier': 'is.workflow.actions.' + ident,
                             'WFWorkflowActionParameters': p})
        return o

    # basic actions
    def comment(self, text):
        self.add('comment', {'WFCommentActionText': text})

    def text(self, *parts, out='Text'):
        return self.add('gettext', {'WFTextActionText': tok(*parts)}, out)

    def hub_url(self):
        """A Text action holding the Hub's address, filled in by a question when you add the shortcut."""
        self.questions.append({'ParameterKey': 'WFTextActionText', 'Category': 'Parameter',
                               'ActionIndex': len(self.actions), 'Text': HUB_QUESTION, 'DefaultValue': DEFAULT_HUB})
        return self.add('gettext', {'WFTextActionText': DEFAULT_HUB}, 'Hub Address')

    def set_var(self, name, value):
        self.add('setvariable', {'WFVariableName': name, 'WFInput': att(value)})

    def format_date(self, date, fmt=None, out='Formatted Date'):
        p = {'WFDate': tok(date)}
        if fmt == 'iso':
            p.update({'WFDateFormatStyle': 'ISO 8601', 'WFISO8601IncludeTime': True})
        else:
            p.update({'WFDateFormatStyle': 'Custom', 'WFDateFormat': fmt, 'WFTimeFormatStyle': 'None'})
        return self.add('format.date', p, out)

    def adjust_date(self, date, minutes, out='Adjusted Date'):
        return self.add('adjustdate', {'WFDate': tok(date), 'WFAdjustOperation': 'Add',
                                       'WFDuration': quantity(minutes, 'min')}, out)

    def replace(self, subject, find, rep, out='Updated Text'):
        return self.add('text.replace', {'WFInput': tok(subject), 'WFReplaceTextFind': find,
                                         'WFReplaceTextReplace': rep, 'WFReplaceTextCaseSensitive': True,
                                         'WFReplaceTextRegularExpression': False}, out)

    def split(self, subject, sep, out='Split Text'):
        return self.add('text.split', {'text': tok(subject), 'WFTextSeparator': 'Custom',
                                       'WFTextCustomSeparator': sep, 'Show-text': True}, out)

    def item(self, lst, which, out, index=None):
        p = {'WFInput': att(lst), 'WFItemSpecifier': which}
        if index is not None:
            p['WFItemIndex'] = index
        return self.add('getitemfromlist', p, out)

    def get_file(self, *path, out='File'):
        return self.add('documentpicker.open', {'WFGetFilePath': tok(*path), 'WFFileErrorIfNotFound': False,
                                                'WFShowFilePicker': False}, out)

    def text_of(self, x, out='Text'):
        return self.add('detect.text', {'WFInput': att(x)}, out)

    def append_file(self, content, *path):
        self.add('file.append', {'WFFilePath': tok(*path), 'WFInput': tok(content),
                                 'WFAppendFileWriteMode': 'Append', 'WFAppendOnNewLine': True})

    def save_file(self, content, *path):
        self.add('documentpicker.save', {'WFInput': att(content), 'WFAskWhereToSave': False,
                                         'WFFileDestinationPath': tok(*path), 'WFSaveFileOverwrite': True})

    def delete_file(self, f):
        self.add('file.delete', {'WFInput': att(f), 'WFDeleteFileConfirmDeletion': False,
                                 'WFDeleteImmediatelyDelete': True})

    def url_encode(self, x, out='URL Encoded Text'):
        return self.add('urlencode', {'WFInput': tok(x), 'WFEncodeMode': 'Encode'}, out)

    def open_url(self, *parts):
        self.add('openurl', {'WFInput': tok(*parts), 'Show-WFInput': True})

    def math(self, a, op, b, out='Calculation Result'):
        return self.add('math', {'WFInput': att(a), 'WFMathOperation': op, 'WFMathOperand': att(b)}, out)

    def timer(self, minutes):
        self.add('timer.start', {'WFDuration': quantity(minutes, 'min')})

    def dictionary(self, pairs, out='Dictionary'):
        items = [{'WFItemType': 0, 'WFKey': tok(k, always=True), 'WFValue': tok(v, always=True)} for k, v in pairs]
        return self.add('dictionary', {'WFItems': {'Value': {'WFDictionaryFieldValueItems': items},
                                                   'WFSerializationType': 'WFDictionaryFieldValue'}}, out)

    def dict_value(self, d, *key, out='Dictionary Value'):
        return self.add('getvalueforkey', {'WFInput': att(d), 'WFDictionaryKey': tok(*key),
                                           'WFGetDictionaryValueType': 'Value'}, out)

    def notify(self, *body):
        self.add('notification', {'WFNotificationActionTitle': 'Hub', 'WFNotificationActionBody': tok(*body),
                                  'WFNotificationActionSound': False})

    def ask_model(self, *prompt, out='Response'):
        return self.add('askllm', {'WFLLMPrompt': tok(*prompt), 'WFLLMModel': 'Apple Intelligence on Device',
                                   'FollowUp': False, 'WFGenerativeResultType': 'Text'}, out)

    def ask(self, prompt, out='Provided Input'):
        return self.add('ask', {'WFAskActionPrompt': prompt, 'WFInputType': 'Text'}, out)

    def stop(self):
        self.add('exit')

    # If / Otherwise / End If
    def if_(self, subject, code, value=None):
        gid = self.uid()
        self.groups.append(gid)
        t = {'WFCondition': code, 'WFInput': {'Type': 'Variable', 'Variable': att(subject)}}
        if isinstance(value, (int, float)):
            t['WFNumberValue'] = value
        elif isinstance(value, str):
            t['WFConditionalActionString'] = value
        p = {'GroupingIdentifier': gid, 'WFControlFlowMode': 0,
             'WFConditions': {'Value': {'WFActionParameterFilterPrefix': -1, 'WFActionParameterFilterTemplates': [t]},
                              'WFSerializationType': 'WFContentPredicateTableTemplate'}}
        # The same condition in the pre-iOS 18 form. Both say the same thing, so either reading matches.
        p.update({k: v for k, v in t.items()})
        p['UUID'] = self.uid()
        self.add('conditional', p)

    def otherwise(self):
        self.add('conditional', {'GroupingIdentifier': self.groups[-1], 'WFControlFlowMode': 1, 'UUID': self.uid()})

    def end_if(self):
        self.add('conditional', {'GroupingIdentifier': self.groups.pop(), 'WFControlFlowMode': 2, 'UUID': self.uid()})

    # Hub log line: time,event,app,value appended to Hub/pending.csv
    def log(self, event, app='', value=''):
        d = self.format_date(NOW, 'iso', out='Log Time')
        parts = [d, ',' + event + ','] + ([app] if app else []) + [','] + ([value] if value else [])
        line = self.text(*parts, out='Log Line')
        self.append_file(line, 'Hub/pending.csv')

    def plist(self):
        assert not self.groups, self.name + ': an If is missing its End If'
        return {
            'WFWorkflowActions': self.actions,
            'WFWorkflowClientVersion': CLIENT_VERSION,
            'WFWorkflowMinimumClientVersion': 900,
            'WFWorkflowMinimumClientVersionString': '900',
            'WFWorkflowIcon': self.icon,
            'WFWorkflowImportQuestions': self.questions,
            'WFWorkflowInputContentItemClasses': ANY_INPUT,
            'WFWorkflowOutputContentItemClasses': [],
            'WFWorkflowTypes': [],
            'WFQuickActionSurfaces': [],
            'WFWorkflowHasShortcutInputVariables': self.takes_input,
            'WFWorkflowHasOutputFallback': False,
            'WFWorkflowNoInputBehavior': {'Name': '', 'Parameters': {}},
            'WFWorkflowName': self.name,
        }


# ---------- the shortcuts ----------
APP_LINKS = [('instagram', 'instagram://'), ('youtube', 'youtube://'), ('tiktok', 'snssdk1233://'),
             ('x', 'twitter://'), ('reddit', 'reddit://'), ('snapchat', 'snapchat://'), ('facebook', 'fb://'),
             ('threads', 'barcelona://'), ('pinterest', 'pinterest://'), ('twitch', 'twitch://')]
MOVE_LINKS = [('Notes', 'mobilenotes://'), ('Books', 'ibooks://'), ('Music', 'music://'), ('Calendar', 'calshow://'),
              ('Reminders', 'x-apple-reminderkit://'), ('Podcasts', 'podcasts://'), ('Spotify', 'spotify://'),
              ('Kindle', 'kindle://'), ('Duolingo', 'duolingo://'), ('Messages', 'sms:'), ('Claude', 'https://claude.ai/')]


def hub_log():
    s = Shortcut('Hub Log', 'list', 'gray',
                 'Writes one line to Hub/pending.csv: event|app|value in, time,event,app,value out. '
                 'Your automations run it.')
    d = s.format_date(NOW, 'iso', out='Log Time')
    line = s.replace(INPUT, '|', ',', out='Fields')
    t = s.text(d, ',', line, out='Log Line')
    s.append_file(t, 'Hub/pending.csv')
    return s


def hub_gate():
    s = Shortcut('Hub Gate', 'lock', 'red',
                 'Stands in front of a covered app. During a pass it lets the app open. Otherwise it sends you to '
                 'the Hub with your latest log lines and the next check-in question.')
    hub = s.hub_url()
    s.set_var('App', INPUT)
    # Pass still running? Hub Pass saves its end time as yyyyMMddHHmmss, so a plain number compare works.
    f = s.get_file('Hub/pass-', var('App'), '.txt', out='Pass File')
    s.if_(f, HAS_ANY)
    ends = s.text_of(f, out='Pass Ends')
    nw = s.format_date(NOW, 'yyyyMMddHHmmss', out='Now')
    left = s.math(ends, '-', nw, out='Pass Left')
    s.if_(left, GREATER, 0)
    s.log('open', var('App'), 'pass')
    s.stop()
    s.end_if()
    s.end_if()
    s.log('open', var('App'), 'gate')
    link = s.text(hub, '?from=', var('App'), out='Link')
    s.set_var('Link', link)
    q = s.get_file('Hub/q-', var('App'), '.txt', out='Question File')
    s.if_(q, HAS_ANY)
    qe = s.url_encode(q, out='Question')
    s.set_var('Link', s.text(var('Link'), '&checkin=1&q=', qe, out='Link With Question'))
    s.delete_file(q)
    s.end_if()
    p = s.get_file('Hub/pending.csv', out='Pending Log')
    s.if_(p, HAS_ANY)
    s.append_file(p, 'Hub/hub-log.csv')
    pe = s.url_encode(p, out='Log Lines')
    s.set_var('Link', s.text(var('Link'), '#ingest=', pe, out='Link With Log'))
    s.delete_file(p)
    s.end_if()
    s.open_url(var('Link'))
    return s


def hub_pass():
    s = Shortcut('Hub Pass', 'key', 'orange',
                 'The Hub runs this when you take a pass: app|minutes|context. It saves when the pass ends, '
                 'logs it, starts a timer, opens the app, then writes your next check-in question on-device.')
    parts = s.split(INPUT, '|', out='Pass Parts')
    s.set_var('App', s.item(parts, 'First Item', out='Pass App'))
    s.set_var('Minutes', s.item(parts, 'Item At Index', out='Pass Minutes', index=2))
    s.set_var('Context', s.item(parts, 'Last Item', out='Pass Context'))
    end = s.adjust_date(NOW, var('Minutes'), out='Pass End')
    stamp = s.format_date(end, 'yyyyMMddHHmmss', out='Pass End Stamp')
    s.save_file(stamp, 'Hub/pass-', var('App'), '.txt')
    s.log('pass', var('App'), var('Minutes'))
    s.timer(var('Minutes'))
    links = s.dictionary(APP_LINKS, out='App Links')
    url = s.dict_value(links, var('App'), out='App Link')
    s.if_(url, HAS_ANY)
    s.open_url(url)
    s.otherwise()
    s.notify('Pass started: ', var('Minutes'), ' minutes. Open ', var('App'), ' yourself, and add it to Hub Pass.')
    s.end_if()
    # Last, so a phone without Apple Intelligence still gets its pass. The Hub falls back to its own questions.
    r = s.ask_model('You help someone scroll less. Their context (goal; top moves; book; next exam; days left; tone): ',
                    var('Context'), '. Write one question under 18 words to ask when they come back from ', var('App'),
                    ' after ', var('Minutes'), ' minutes. Match the tone. Reply with the question only.',
                    out='Check-in Question')
    s.save_file(r, 'Hub/q-', var('App'), '.txt')
    return s


def hub_timer():
    s = Shortcut('Hub Timer', 'stopwatch', 'blue',
                 'Runs a focus timer for a move (minutes|label, like 25|Study block) and logs it.')
    parts = s.split(INPUT, '|', out='Timer Parts')
    s.set_var('Minutes', s.item(parts, 'First Item', out='Timer Minutes'))
    s.set_var('Label', s.item(parts, 'Last Item', out='Timer Label'))
    s.log('timer', var('Label'), var('Minutes'))
    s.timer(var('Minutes'))
    return s


def hub_open():
    s = Shortcut('Hub Open', 'star', 'green',
                 'Opens the app behind a move, like Notes or Books, and logs it. Add your own apps to the list.')
    links = s.dictionary(MOVE_LINKS, out='Move Apps')
    url = s.dict_value(links, INPUT, out='Move App Link')
    s.if_(url, HAS_ANY)
    s.open_url(url)
    s.otherwise()
    s.notify('Add ', INPUT, ' to the list in Hub Open.')
    s.end_if()
    s.log('move', INPUT, 'open')
    return s


def hub_pick():
    s = Shortcut('Hub Pick', 'filmstrip', 'purple',
                 "Asks Apple's on-device model for a book or movie and brings the answer back to the Hub.")
    hub = s.hub_url()
    r = s.ask_model(INPUT, out='Pick')
    e = s.url_encode(r, out='Encoded Pick')
    s.open_url(hub, '?pick=', e)
    return s


def hub_sync():
    s = Shortcut('Hub Sync', 'syncArrows', 'teal',
                 'Sends waiting log lines to the Hub and opens its Data tab. Put it on your Home Screen or Back Tap.',
                 takes_input=False)
    hub = s.hub_url()
    p = s.get_file('Hub/pending.csv', out='Pending Log')
    s.if_(p, HAS_ANY)
    s.append_file(p, 'Hub/hub-log.csv')
    e = s.url_encode(p, out='Log Lines')
    s.delete_file(p)
    s.open_url(hub, '?synced=1&tab=data#ingest=', e)
    s.otherwise()
    s.open_url(hub, '?synced=1&tab=data')
    s.end_if()
    return s


def hub_backup():
    s = Shortcut('Hub Backup', 'archive', 'darkblue',
                 'Saves a full Hub backup to iCloud Drive/Shortcuts/Hub/backups. Run on its own, it opens the '
                 "Hub's backup screen.")
    hub = s.hub_url()
    s.if_(INPUT, HAS_ANY)
    d = s.format_date(NOW, 'yyyy-MM-dd', out='Backup Day')
    s.save_file(INPUT, 'Hub/backups/hub-backup-', d, '.json')
    s.open_url(hub, '?backedup=1')
    s.otherwise()
    s.open_url(hub, '?backup=1')
    s.end_if()
    return s


def hub_honcho():
    s = Shortcut('Hub Honcho', 'chatBubble', 'violet',
                 "Head Honcho's on-device brain. The Hub sends a question with a short summary of your data; "
                 "Apple's on-device model answers and the answer goes back to the Hub. Run it yourself, or ask "
                 'Siri "Hub Honcho", to ask a question by voice.')
    hub = s.hub_url()
    s.if_(INPUT, HAS_ANY)
    r = s.ask_model(INPUT, out='Answer')
    e = s.url_encode(r, out='Encoded Answer')
    s.open_url(hub, '?tab=honcho#honcho=', e)
    s.otherwise()
    a = s.ask('What do you want to ask Head Honcho?', out='Question')
    qe = s.url_encode(a, out='Encoded Question')
    s.open_url(hub, '?tab=honcho&ask=', qe)
    s.end_if()
    return s


ALL = [hub_log, hub_gate, hub_pass, hub_timer, hub_open, hub_pick, hub_sync, hub_backup, hub_honcho]


# ---------- checks ----------
def check(sc, data):
    """Structural checks, so a typo fails here and not on the phone."""
    acts = data['WFWorkflowActions']
    seen, groups, names = set(), [], {'App', 'Minutes', 'Context', 'Label', 'Link'}
    set_vars = set()

    def walk(v, where):
        if isinstance(v, dict):
            if v.get('Type') == 'ActionOutput':
                assert v['OutputUUID'] in seen, '%s: %s uses an output that is not made earlier' % (sc.name, where)
            if v.get('Type') == 'Variable' and 'VariableName' in v:
                assert v['VariableName'] in set_vars, '%s: %s reads %s before it is set' % (sc.name, where, v['VariableName'])
            if v.get('WFSerializationType') == 'WFTextTokenString':
                s = v['Value']['string']
                units = s.encode('utf-16-le')
                for k in v['Value'].get('attachmentsByRange', {}):
                    pos = int(k.strip('{}').split(',')[0])
                    assert units[pos * 2:pos * 2 + 2] == '￼'.encode('utf-16-le'), '%s: bad token position' % sc.name
                assert s.count('￼') == len(v['Value'].get('attachmentsByRange', {})), sc.name + ': stray placeholder'
            for k, x in v.items():
                walk(x, where)
        elif isinstance(v, list):
            for x in v:
                walk(x, where)

    for i, a in enumerate(acts):
        ident = a['WFWorkflowActionIdentifier']
        p = a['WFWorkflowActionParameters']
        assert ident.startswith('is.workflow.actions.'), ident
        walk(p, '%s #%d' % (ident, i))
        if ident.endswith('.conditional'):
            mode = p['WFControlFlowMode']
            if mode == 0:
                groups.append(p['GroupingIdentifier'])
            elif mode == 1:
                assert groups and groups[-1] == p['GroupingIdentifier'], sc.name + ': Otherwise outside its If'
            else:
                assert groups.pop() == p['GroupingIdentifier'], sc.name + ': End If does not match'
        if ident.endswith('.setvariable'):
            assert p['WFVariableName'] in names, sc.name + ': unexpected variable ' + p['WFVariableName']
            set_vars.add(p['WFVariableName'])
        if 'UUID' in p and not ident.endswith('.conditional'):
            seen.add(p['UUID'])
    assert not groups, sc.name + ': unclosed If'
    for q in data['WFWorkflowImportQuestions']:
        a = acts[q['ActionIndex']]
        assert a['WFWorkflowActionIdentifier'] == 'is.workflow.actions.gettext', sc.name + ': question points at the wrong action'
        assert q['ParameterKey'] in a['WFWorkflowActionParameters'], sc.name + ': question key missing'
    uses_input = any('ExtensionInput' in repr(a) for a in acts)
    assert uses_input == data['WFWorkflowHasShortcutInputVariables'], sc.name + ': input flag is wrong'
    # Round trip through the binary format.
    assert plistlib.loads(plistlib.dumps(data, fmt=plistlib.FMT_BINARY)) == data


def build():
    out = {}
    for make in ALL:
        sc = make()
        data = sc.plist()
        check(sc, data)
        out[sc.name + '.shortcut'] = plistlib.dumps(data, fmt=plistlib.FMT_BINARY, sort_keys=True)
    return out


def main():
    files = build()
    if '--check' in sys.argv:
        bad = [n for n, b in files.items() if not os.path.exists(os.path.join(OUT, n)) or open(os.path.join(OUT, n), 'rb').read() != b]
        if bad:
            print('Out of date: ' + ', '.join(bad) + '. Run python3 tools/build-shortcuts.py')
            sys.exit(1)
        print('All %d shortcut files match.' % len(files))
        return
    os.makedirs(OUT, exist_ok=True)
    for n in os.listdir(OUT):
        if n.endswith('.shortcut') and n not in files:
            os.remove(os.path.join(OUT, n))
    for n, b in files.items():
        with open(os.path.join(OUT, n), 'wb') as f:
            f.write(b)
    print('Wrote %d shortcuts to shortcuts/unsigned. Sign them on a Mac: bash shortcuts/sign-all.sh' % len(files))


if __name__ == '__main__':
    main()
