<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEnquiryRequest;
use App\Mail\EnquiryReceived;
use App\Models\Enquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\View\View;
use Throwable;

class EnquiryController extends Controller
{
    public function create(): View
    {
        return view('pages.collaborate');
    }

    public function store(StoreEnquiryRequest $request): RedirectResponse
    {
        if (! $request->isSpam()) {
            $enquiry = Enquiry::create($request->validated());

            // The enquiry is already saved, so a mail failure must not lose it or show the visitor an error.
            if ($to = config('seashellter.enquiry_email')) {
                try {
                    Mail::to($to)->send(new EnquiryReceived($enquiry));
                } catch (Throwable $e) {
                    report($e);
                }
            }
        }

        return to_route('collaborate')->with('sent', true);
    }
}
