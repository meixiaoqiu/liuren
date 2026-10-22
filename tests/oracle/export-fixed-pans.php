<?php
// Run in the frozen Public checkout with /fixtures mounted read-only.
require 'vendor/autoload.php';

use App\Domain\Pan\Rules\PanRuleEngine;
use App\Services\PanCalculator;

date_default_timezone_set('Asia/Shanghai');
$calculator = new PanCalculator;
$engine = new PanRuleEngine;
$cases = [];

function caseKey(int $pointer, int $day, string $period): string {
    return sprintf('%02d-%02d-%s', $pointer, $day, $period);
}

function collectCase(string $input): string {
    global $cases, $calculator, $engine;
    $result = $calculator->calculate($input);
    $pan = $result->toArray();
    $day = array_search([$pan['rigan'], $pan['rizhi']], PanCalculator::$jiazi2Ganzhi, true);
    $key = caseKey($pan['tianpan'][0], $day, $pan['guirenPeriod']);
    if (!isset($cases[$key])) {
        $cases[$key] = [
            'id' => $key, 'input' => $input, 'pan' => $pan,
            'matches' => array_map(static fn ($match) => [...$match->toArray(), 'isPrimary' => $match->isPrimary], $engine->evaluate($result)),
        ];
    }
    return $key;
}

foreach (explode("\n", trim(gzdecode(file_get_contents('/fixtures/php-final-pans.ndjson.gz')))) as $line) {
    collectCase(json_decode($line, true, flags: JSON_THROW_ON_ERROR)['input']);
}

$day = new DateTimeImmutable('2000-01-01', new DateTimeZone('+08:00'));
$end = $day->modify('+20 years');
for (; count($cases) < 1440 && $day < $end; $day = $day->modify('+1 day')) {
    $civil = $day->format('Y-m-d');
    $sun = date_sun_info($day->setTime(12, 0)->getTimestamp(), 39.9042, 116.4074);
    $solar = com\tyme\solar\SolarTime::fromYmdHms((int) $day->format('Y'), (int) $day->format('m'), (int) $day->format('d'), 0, 0, 0);
    $dayIndex = $solar->getLunarHour()->getEightChar()->getDay()->getIndex();
    foreach (range(0, 23) as $hour) {
        $time = $day->setTime($hour, 0);
        $timestamp = $time->getTimestamp();
        $period = $timestamp >= $sun['sunrise'] && $timestamp < $sun['sunset'] ? 'day' : 'night';
        $input = sprintf('%s %02d:00:00', $civil, $hour);
        $general = PanCalculator::getYuejiang(PanCalculator::time2array($input));
        $pointer = ($general - PanCalculator::$hour2Shichen[$hour] + 12) % 12;
        $candidate = caseKey($pointer, ($dayIndex + (int) ($hour === 23)) % 60, $period);
        if (!isset($cases[$candidate]) && collectCase($input) !== $candidate) {
            throw new RuntimeException('Search prediction disagrees with frozen result: '.$input);
        }
    }
}
if (count($cases) !== 1440) {
    throw new RuntimeException('Incomplete fixed chart coverage: '.count($cases));
}
ksort($cases);
foreach ($cases as $case) {
    echo json_encode($case, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), "\n";
}
