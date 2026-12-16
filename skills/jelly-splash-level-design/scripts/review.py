"""Local Jelly Splash case-study metrics. Python 3.9+, standard library only."""
import argparse
import csv
import json
import math
import sys
from collections import Counter
from contextlib import nullcontext
from statistics import median


def read(path, required):
    stream = nullcontext(sys.stdin) if path == '-' else open(path, encoding='utf-8-sig', newline='')
    with stream as f:
        reader = csv.DictReader(f, strict=True)
        fields = reader.fieldnames or []
        if len(set(fields)) != len(fields):
            raise ValueError(f'{path} has duplicate columns')
        missing = set(required) - set(fields)
        if missing:
            raise ValueError(f'{path} needs columns {sorted(missing)}')
        for source in reader:
            ref = f'{path} line {reader.line_num}'
            if None in source or None in source.values():
                raise ValueError(f'{ref} has the wrong number of cells')
            row = {key: val.strip() for key, val in source.items()}
            if any(not row[field] for field in required):
                raise ValueError(f'{ref} has a blank required cell')
            yield ref, row


def count(row, field, ref):
    if not row[field].isdecimal():
        raise ValueError(f'{ref} needs a nonnegative integer in {field}')
    return int(row[field])


def key(row):
    return (row.get('build', ''), row.get('cohort', ''), row['level'])


def percent(n, d):
    return round(100*n/d, 2) if d else None


def new_group():
    return {'results': Counter(), 'completed': [], 'near_completed': 0,
            'all_attempts': 0, 'all_near': 0, 'turns': [], 'role': ''}


def collect(journeys, turns):
    data, seen = {}, set()
    if journeys:
        for ref, row in read(journeys, ['level','journey','attempts','near_losses','result']):
            k = key(row)
            if (k, row['journey']) in seen:
                raise ValueError(f'{ref} repeats a journey in the same group')
            seen.add((k, row['journey']))
            g = data.setdefault(k, new_group())
            result = row['result'].lower()
            role = row.get('role', '').lower()
            if role and role not in {'relief','buildup','blocker'}:
                raise ValueError(f'{ref} needs relief, buildup or blocker')
            if role and g['role'] and role != g['role']:
                raise ValueError(f'{ref} conflicts with this level’s intended role')
            if result not in {'won','left','open'}:
                raise ValueError(f'{ref} needs won, left or open')
            n = count(row,'attempts',ref)
            near = count(row,'near_losses',ref)
            if near > n - int(result == 'won'):
                raise ValueError(f'{ref} has too many near losses or no winning attempt')
            g['role'] = role or g['role']
            g['results'][result] += 1
            g['all_attempts'] += n
            g['all_near'] += near
            if result == 'won':
                g['completed'].append(n)
                g['near_completed'] += near
    if turns:
        for ref, row in read(turns, ['level','possible','good']):
            n = count(row, 'possible', ref)
            good = count(row, 'good', ref)
            if good > n:
                raise ValueError(f'{ref} lists more good choices than possible choices')
            data.setdefault(key(row), new_group())['turns'].append((n, good))
    if not data:
        raise ValueError('No records found')
    return data


def report(k, g, threshold):
    out = dict(zip(['build','cohort','level'], k))
    results = g['results']
    if results:
        wins = g['completed']
        players = sum(results.values())
        attempts = g['all_attempts']
        losses = attempts - len(wins)
        n, near = sum(wins), g['near_completed']
        ratio = n / near if near else None
        if not wins:
            flag = 'no_completed_journeys'
        elif n == len(wins):
            flag = 'only_first_try_wins_among_completers'
        elif not near:
            flag = 'no_near_losses_among_completers'
        elif ratio > threshold:
            flag = 'above_reference'
        else:
            flag = 'at_or_below_reference'
        out.update(
            intended_role=g['role'] or None, entrants=players, won=len(wins),
            left=results['left'], open=results['open'],
            first_try_wins=wins.count(1), median_attempts_to_win=median(wins) if wins else None,
            observed_attempts=attempts, observed_losses=losses,
            attempt_loss_pct=percent(losses,attempts), observed_near_losses=g['all_near'],
            through_first_win_attempts=n, through_first_win_near_losses=near,
            fuuu=round(ratio,4) if near else None, reference=threshold, review=flag)
    turns = g['turns']
    if turns:
        out['turns'] = {
            'sampled': len(turns),
            'possible_histogram': dict(sorted(Counter(n for n,_ in turns).items())),
            'good_histogram': dict(sorted(Counter(m for _,m in turns).items())),
            'no_visible_choices': sum(n == 0 for n,_ in turns),
            'one_good_choice': sum(m == 1 for _,m in turns),
            'three_good_choices': sum(m == 3 for _,m in turns),
            'inside_example_bands_pct': percent(sum(3 <= n <= 7 and 1 <= m <= 3 for n,m in turns),len(turns)),
        }
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('journeys',nargs='?',help='First-win journey CSV, or - for stdin')
    parser.add_argument('--turns',help='Optional sampled board CSV')
    parser.add_argument('--reference',type=float,default=10.0,help='Flag FUUU strictly above this value')
    args = parser.parse_args()
    if not (args.journeys or args.turns) or args.journeys == args.turns == '-':
        parser.error('Provide at least one CSV and use stdin at most once')
    if not math.isfinite(args.reference) or args.reference <= 0:
        parser.error('Reference must be finite and positive')
    try:
        groups = collect(args.journeys,args.turns)
        output = [report(k,g,args.reference) for k,g in groups.items()]
        print(json.dumps(output, indent=2, ensure_ascii=False, allow_nan=False))
    except (csv.Error,ValueError,OSError,OverflowError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
