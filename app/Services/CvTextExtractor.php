<?php

namespace App\Services;

use App\Exceptions\RoastException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use PhpOffice\PhpWord\Element\AbstractContainer;
use PhpOffice\PhpWord\Element\AbstractElement;
use PhpOffice\PhpWord\Element\Link;
use PhpOffice\PhpWord\Element\ListItem;
use PhpOffice\PhpWord\Element\Table;
use PhpOffice\PhpWord\Element\Text;
use PhpOffice\PhpWord\Element\TextRun;
use PhpOffice\PhpWord\Element\Title;
use PhpOffice\PhpWord\IOFactory;
use Smalot\PdfParser\Parser as PdfParser;
use Throwable;

/**
 * Turns an uploaded PDF or DOCX CV into plain text.
 *
 * The upload is never stored or moved: PHP deletes its temp file when the
 * request ends, so CVs are never kept.
 */
class CvTextExtractor
{
    /** Below this, the file is almost certainly a scanned image. */
    public const int MIN_CHARACTERS = 200;

    /** Caps the API cost. A long two-page CV is about 6,000 characters. */
    public const int MAX_CHARACTERS = 15000;

    /**
     * @throws RoastException
     */
    public function extract(UploadedFile $file): string
    {
        $path = $file->getRealPath();

        if ($path === false) {
            throw RoastException::unreadable();
        }

        try {
            $text = $this->isDocx($file) ? $this->fromDocx($path) : $this->fromPdf($path);
        } catch (Throwable) {
            throw RoastException::unreadable();
        }

        $text = $this->clean($text);

        if (mb_strlen($text) < self::MIN_CHARACTERS) {
            throw RoastException::scannedPdf();
        }

        return Str::limit($text, self::MAX_CHARACTERS, '');
    }

    private function isDocx(UploadedFile $file): bool
    {
        return $file->guessExtension() === 'docx'
            || strtolower($file->getClientOriginalExtension()) === 'docx';
    }

    private function fromPdf(string $path): string
    {
        return (new PdfParser)->parseFile($path)->getText();
    }

    private function fromDocx(string $path): string
    {
        $lines = [];

        foreach (IOFactory::load($path, 'Word2007')->getSections() as $section) {
            $this->collect($section, $lines);
        }

        // PhpWord's reader HTML-escapes the text it reads ("&" becomes "&amp;",
        // "'" becomes "&#039;"), so turn it back into plain text.
        return html_entity_decode(implode("\n", $lines), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    /**
     * Walk the DOCX element tree, one line of text per paragraph. Text runs,
     * table cells and sections hold child elements, so recurse into those.
     *
     * @param  list<string>  $lines
     */
    private function collect(AbstractElement $element, array &$lines): void
    {
        $text = match (true) {
            $element instanceof TextRun => $element->getText(),
            $element instanceof Text, $element instanceof Link, $element instanceof ListItem => (string) $element->getText(),
            $element instanceof Title => is_string($element->getText()) ? $element->getText() : $element->getText()->getText(),
            default => null,
        };

        if ($text !== null) {
            $lines[] = $text;

            return;
        }

        if ($element instanceof Table) {
            foreach ($element->getRows() as $row) {
                foreach ($row->getCells() as $cell) {
                    $this->collect($cell, $lines);
                }
            }

            return;
        }

        if ($element instanceof AbstractContainer) {
            foreach ($element->getElements() as $child) {
                $this->collect($child, $lines);
            }
        }
    }

    /**
     * Collapse repeated spaces and blank lines, then trim.
     */
    private function clean(string $text): string
    {
        $text = str_replace(["\r\n", "\r", "\t", "\u{00A0}"], ["\n", "\n", ' ', ' '], $text);
        $text = preg_replace('/[ ]{2,}/', ' ', $text) ?? $text;
        $text = preg_replace("/ *\n\s*\n+/", "\n\n", $text) ?? $text;

        return trim($text);
    }
}
