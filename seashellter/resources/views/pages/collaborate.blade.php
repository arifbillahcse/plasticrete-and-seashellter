@use('App\Enums\EnquiryField')
<x-layout title="Collaborate" description="Pete Abrams is looking for coastal ecologists, marine engineers, aquaculture growers and materials researchers.">
    <section class="band shoal">
        <div class="split">
            <div class="stack">
                <h1>Write to Pete</h1>
                <p class="lead">He is looking for people who can help answer three things:</p>
                <ul style="padding-left:1.2em">
                    <li>What settles and grows on a sand-encrusted plastic surface</li>
                    <li>How waves load a ring of linked pods, and how the joints should flex</li>
                    <li>Where a small living breakwater or nursery ring could be piloted</li>
                </ul>
                <p>You are welcome to ask to see test samples. General questions are fine too.</p>
            </div>
            <div>
                @if (session('sent'))
                    <div role="status" class="stack">
                        <h2>Your message has been sent</h2>
                        <p class="lead">Thank you. Pete will reply to the email address you gave.</p>
                        <p><a href="{{ route('field-tests') }}">See the field tests</a></p>
                    </div>
                @else
                    <form method="post" action="{{ route('collaborate.store') }}" novalidate>
                        @csrf
                        <x-field name="name" label="Your name" autocomplete="name"/>
                        <x-field name="email" label="Email" type="email" autocomplete="email"/>
                        <x-field name="organisation" label="Organisation (optional)" autocomplete="organization" :required="false"/>
                        <div class="field">
                            <label for="field">Your field</label>
                            <select id="field" name="field" required @error('field') aria-invalid="true" aria-describedby="field-error" @enderror>
                                <option value="">Choose one</option>
                                @foreach (EnquiryField::cases() as $case)
                                    <option value="{{ $case->value }}" @selected(old('field') === $case->value)>{{ $case->getLabel() }}</option>
                                @endforeach
                            </select>
                            @error('field')<p class="error" id="field-error">{{ $message }}</p>@enderror
                        </div>
                        <div class="field">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" maxlength="5000" required @error('message') aria-invalid="true" aria-describedby="message-error" @enderror>{{ old('message') }}</textarea>
                            @error('message')<p class="error" id="message-error">{{ $message }}</p>@enderror
                        </div>
                        <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
                        <button class="button">Send message</button>
                        <p class="small" style="margin-top:16px">Your details are used only to answer you.</p>
                    </form>
                @endif
            </div>
        </div>
    </section>
</x-layout>
