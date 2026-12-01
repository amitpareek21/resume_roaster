<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreRoastRequest extends FormRequest
{
    /**
     * Anyone can request a roast. There are no accounts yet.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'cv' => ['required', 'file', 'mimes:pdf,docx', 'max:5120'],
            'mode' => ['required', 'in:genz,chat'],
            'level' => ['required_if:mode,genz', 'nullable', 'in:easy,hard,nightmare'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cv.required' => 'Pick a CV to upload first.',
            'cv.file' => 'That upload didn’t work. Try picking the file again.',
            'cv.uploaded' => 'That upload didn’t work. The file may be over 5 MB.',
            'cv.mimes' => 'We can only read PDF or DOCX files.',
            'cv.max' => 'That file is over 5 MB. Try a smaller one.',
            'mode.required' => 'Pick a mode: Gen Z or Chat.',
            'mode.in' => 'Pick a mode: Gen Z or Chat.',
            'level.required_if' => 'Pick how cooked you want to be.',
            'level.in' => 'Pick how cooked you want to be.',
        ];
    }

    public function level(): ?string
    {
        return $this->input('mode') === 'genz' ? $this->string('level')->toString() : null;
    }
}
