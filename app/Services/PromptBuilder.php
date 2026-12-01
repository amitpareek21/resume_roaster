<?php

namespace App\Services;

/**
 * Renders the Blade prompt for a mode. The wording lives in
 * resources/views/prompts, so improving the roasts means editing a Blade
 * file, not this class.
 */
class PromptBuilder
{
    public function build(string $mode, string $cvText, ?string $level): string
    {
        $view = $mode === 'genz' ? 'prompts.genz' : 'prompts.chat';

        return view($view, [
            'cvText' => $this->fenceSafe($cvText),
            'level' => $level ?? 'hard',
        ])->render();
    }

    /**
     * Stop a CV from closing the cv tags early and sneaking text in as
     * instructions.
     */
    private function fenceSafe(string $cvText): string
    {
        return (string) preg_replace('#</?\s*cv\s*>#i', '', $cvText);
    }
}
