<?php
require '/var/www/html/liuren/vendor/autoload.php';
date_default_timezone_set('Asia/Shanghai');
$calculator = new App\Services\PanCalculator;
$fixture = json_decode(file_get_contents('tests/Fixtures/pan_regression_720.json'), true, flags: JSON_THROW_ON_ERROR);
$inputs = array_column($fixture['cases'], 'input');
foreach ([1582, 1899, 1900, 1949, 1988, 1991, 2000, 2024, 2026, 2099, 2400] as $year) {
    $term = com\tyme\solar\SolarTime::fromYmdHms($year, 1, 1, 12, 0, 0)->getTerm();
    for ($i = 0; $i <= 24; $i++, $term = $term->next(1)) {
        $time = $term->getJulianDay()->getSolarTime();
        foreach ([-1, 0, 1] as $delta) {
            $near = $time->next($delta);
            $inputs[] = sprintf('%04d-%02d-%02d %02d:%02d:%02d', $near->getYear(), $near->getMonth(), $near->getDay(), $near->getHour(), $near->getMinute(), $near->getSecond());
        }
    }
}
foreach (['05:44:54','05:44:55','05:44:56','18:41:56','18:41:57','18:41:58'] as $time) {
    $inputs[] = '2013-09-04 '.$time;
}
array_push($inputs, '2024-02-29 22:59:59', '2024-02-29 23:00:00', '2024-03-01 00:00:00',
    '2024-08-11T06:00:00Z', '2024-08-11T14:00:00+08:00', '1940-06-01 00:00:00');
$flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR;
foreach (array_unique($inputs) as $input) {
    $pan = $calculator->calculate($input);
    $record = App\Support\PanCreationData::fromCalculatedPan($pan->toArray(), $input);
    $facts = App\Domain\Pan\Facts\PanFacts::from($pan);
    echo json_encode([
        'input' => $input,
        'pan' => $pan->toArray(),
        'hash' => App\Support\PanCreationData::stableHash($record),
        'season' => $facts->seasonalPeriod(),
        'void' => array_values(array_filter(range(0, 11), static fn ($branch) => $facts->isBranchXunVoid($branch))),
        'shensha' => App\Domain\Pan\Shensha\ZaieShensha::forPan($pan->get('yuezhi'), $pan->get('nianzhi')),
    ], $flags), "\n";
}
