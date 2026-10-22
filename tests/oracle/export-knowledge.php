<?php
// Run in the frozen Public PHP checkout with /fixtures mounted read-only.
require 'vendor/autoload.php';

use App\Data\PanResult;
use App\Domain\Pan\BiFa\BiFaRuleEngine;
use App\Domain\Pan\BiFa\BiFaRuleRegistry;
use App\Domain\Pan\Facts\PanFacts;
use App\Domain\Pan\Rules\PanRuleEngine;
use App\Domain\Pan\Rules\RuleRegistry;
use App\Extensions\BiFaExtensionRegistry;
use App\Services\PanCalculator;
use App\Support\BiFaPageCatalog;
use App\Support\BiFaResearchDocument;
use App\Support\KeJingPageCatalog;
use App\Support\KeJingResearchDocument;
use App\Support\QuickReferenceCatalog;

date_default_timezone_set('Asia/Shanghai');

function emit(array $row): void {
    echo json_encode($row, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), "\n";
}

$registry = new RuleRegistry;
$engine = new PanRuleEngine($registry);
$biFa = new BiFaRuleEngine(new BiFaRuleRegistry(new BiFaExtensionRegistry));
$rules = [];
foreach ($registry->rules() as $rule) {
    $constants = (new ReflectionClass($rule))->getConstants();
    $rules[] = [
        'code' => $rule->code(),
        'name' => $constants['NAME'],
        'group' => $constants['GROUP'],
        'description' => $constants['DESCRIPTION'],
        'marker' => $constants['MARKER'] ?? '经',
        'gua' => $constants['GUA'] ?? null,
        'guaSymbol' => $constants['GUA_SYMBOL'] ?? null,
        'xiang' => $constants['XIANG'] ?? null,
        'coverageAreas' => $constants['COVERAGE_AREAS'] ?? $constants['PLATE_COVERAGE_AREAS'] ?? [],
        'definition' => $rule->definition(),
    ];
}
$lessons = array_map(static fn ($lesson) => [
    ...$lesson, 'original' => (new KeJingResearchDocument)->original($lesson),
], KeJingPageCatalog::lessons());
$laws = array_map(static fn ($law) => [
    ...$law, 'original' => (new BiFaResearchDocument)->original($law),
], BiFaPageCatalog::laws());
$reference = [];
foreach (['categories','stems','branches','generatingCycle','overcomingCycle','stemCombinations','stemLodgings',
    'liuhe','clashes','harms','breaks','sanhe','punishments','prosperity','voids','monthGenerals','heavenlyGenerals',
    'zaieMonthly','zaieYearly','zaieQiuMu'] as $section) {
    $reference[$section] = QuickReferenceCatalog::$section();
}
emit(['rules' => $rules, 'lessons' => $lessons, 'laws' => $laws, 'reference' => $reference]);

function evaluate(array $pan): array {
    global $engine, $biFa;
    $result = new PanResult($pan);
    return [
        'matches' => array_map(static fn ($match) => [...$match->toArray(), 'isPrimary' => $match->isPrimary], $engine->evaluate($result)),
        'notEvaluated' => $engine->notEvaluated($result),
        'coverageNotices' => $engine->coverageNotices($result),
        'bifa' => array_map(static fn ($match) => $match->toArray(), $biFa->evaluate($result)),
    ];
}

$calculator = new PanCalculator;
foreach (explode("\n", trim(gzdecode(file_get_contents('/fixtures/php-final-pans.ndjson.gz')))) as $line) {
    $input = json_decode($line, true, flags: JSON_THROW_ON_ERROR)['input'];
    $pan = $calculator->calculate($input)->toArray();
    $facts = PanFacts::from(new PanResult($pan));
    emit(['input' => $input, ...evaluate($pan), 'facts' => [
        'civilDay' => $facts->civilDaySexagenaryDayIndex(),
        'lunarDay' => $facts->lunarDayNumber(),
        'lunarMonthDays' => $facts->lunarMonthDayCount(),
        'fourLi' => $facts->fourLiDay(),
        'fenZhi' => $facts->fenZhiDay(),
        'forward' => $facts->isNoblemanMovingForward(),
        'backward' => $facts->isNoblemanMovingBackward(),
        'ground' => $facts->noblemanGroundPosition(),
        'front' => array_map($facts->noblemanFrontGeneralRankAtGroundPosition(...), range(0, 11)),
        'rear' => array_map($facts->noblemanRearGeneralRankAtGroundPosition(...), range(0, 11)),
    ]]);
}

// Cover every trace method with each plate gate and with the recorded flag off.
$initial = array_column(array_map(static fn ($r) => (new ReflectionClass($r))->getConstants(), $registry->rules()), 'METHOD');
$initial = array_unique([...$initial, 'biyong', 'zhiyi', 'shehai', 'future_unimplemented_method']);
foreach ([[], ['fanyin'], ['fuyin']] as $plates) {
    foreach ([[], ['fanyin_wuyi'], ['fuyin_ziren'], ['fuyin_zixin'], ['fuyin_duzhuan']] as $patterns) {
        foreach ($initial as $method) {
            foreach ([true, false] as $recorded) {
                $pan = ['calculationTrace' => [
                    'plate_patterns' => $plates, 'lesson_patterns' => $patterns,
                    'initial_transmission' => ['recorded' => $recorded, 'method' => $method, 'evidence' => ['source' => 'synthetic']],
                    'middle_transmission' => ['recorded' => true, 'method' => 'chong'],
                    'final_transmission' => ['recorded' => true, 'method' => $method],
                ]];
                emit(['pan' => $pan, ...evaluate($pan)]);
            }
        }
    }
}

$later = ['chong','tianpan_shunchuan','hushi_sanchuan','dongshe_yanmu_sanchuan','gan_shangshen','fanyin_wuqin',null];
foreach ($later as $middle) {
    foreach ($later as $final) {
        foreach ([true, false] as $middleRecorded) {
            foreach ([true, false] as $finalRecorded) {
                $pan = ['calculationTrace' => [
                    'initial_transmission' => ['recorded' => true, 'method' => 'fanyin_wuqin'],
                    'middle_transmission' => ['recorded' => $middleRecorded, 'method' => $middle],
                    'final_transmission' => ['recorded' => $finalRecorded, 'method' => $final],
                ]];
                emit(['pan' => $pan, ...evaluate($pan)]);
            }
        }
    }
}

for ($a = 0; $a < 12; $a++) {
    for ($b = 0; $b < 12; $b++) {
        for ($c = 0; $c < 12; $c++) {
            $pan = [
                'calculationTrace' => ['initial_transmission' => ['recorded' => true, 'method' => 'bazhuan']],
                'sanchuan0' => $a, 'sanchuan1' => $b, 'sanchuan2' => $c,
                'sanchuan0tianjiang' => $a, 'sanchuan1tianjiang' => $b, 'sanchuan2tianjiang' => $c,
            ];
            emit(['pan' => $pan, ...evaluate($pan)]);
        }
    }
}
