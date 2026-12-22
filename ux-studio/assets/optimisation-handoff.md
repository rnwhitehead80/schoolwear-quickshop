# Next Fabric optimisation studies: tests 05, 10, 14 and 18

22 December 2026. UK mobile web, with responsive desktop layouts.

These are interactive design hypotheses. Controls are illustrative baselines and require validation against the current production mobile journey. Benefits are hypotheses, with no predicted or measured uplift. Product information uses public GB / GBP snapshots. Stock, delivery charges, bag operations and all account outcomes are simulated.

Each page supports control/variant comparison, a link carrying the treatment and scenario, reset, scenario selection and an in-page brief. A shared product adapter is in `optimisation-products.json`. Bag context uses session storage on the prototype origin only. No credentials, analytics or personal data are sent. The example account details are read-only.

## Test 05: Visible applied filters

Prototype: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/p/test-05-applied-filters/

Problem and audience: UK mobile shoppers refining a product list may need to check and change several selections. Validate the existing overview before finalising a treatment. Baymard research supports an applied-filter overview; it does not establish a Next mobile defect.

Objective and hypothesis: An obvious, compact summary will make refinement easier and increase progression to a product. Customer benefit: less checking and re-entry. Business benefit: more qualified product consideration.

Control: illustrative filter drawer with selected values retained. Variant: the same drawer plus visible individual filter chips, Clear all and an accurate result count. Product data and filtering logic are identical.

Try: remove Black while retaining Regular leg; change filters in the drawer; cancel with Escape; clear all; choose Under £10 for zero results; open a product, select a size, add to the example bag; inspect the simulated data-error scenario.

Acceptance criteria:

- Removing one chip changes only that filter. Clear all removes every active refinement.
- Cancelled drawer changes do not apply. Applying or removing filters retains a predictable focus target and announces the new count.
- Counts describe the small local product sample, with no implied full-catalogue coverage.
- No results offers Edit filters and Clear all. Data errors offer retry and preserve selections.
- Labels wrap without losing the remove action at mobile width or enlarged text.

Components and content: Fabric chips, outlined filter button, native selection controls, modal drawer, product cards and result status. Preserve independent filter removal already available in any verified baseline.

Experiment: trigger when a listing has active filters, before treatment exposure. Primary outcome is sessions reaching a PDP divided by all eligible randomised filtered-list sessions. Guardrails: completed orders, accidental clears, filter churn, performance and accessibility task completion. Suggested events: filtered_list_eligible, filter_summary_rendered, chip_removed, clear_all, pdp_view. Agree assignment and attribution before launch.

Dependencies and proposed owners: Browse design and engineering, Search and Analytics. Confirm current mobile summary, count semantics and catalogue coverage. The prototype's length and price options are a limited sample, not a production filter specification.

Comparable research: https://baymard.com/research-articles/current-state-product-list-and-filtering

## Test 10: Earlier delivery clarity

Prototype: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/p/test-10-delivery-clarity/

Problem and audience: UK PDP shoppers need to understand delivery implications before committing to an item. Objective: reduce downstream cost surprise and uncertainty. Customer benefit: earlier cost understanding. Business hypothesis: improve completed-order conversion.

Control: the same delivery information inside an accordion below the purchase action. Variant: a concise summary near price and purchase options. Facts and fees are identical between treatments.

Try: furniture (£30 example), fashion (£4.95 example), unquoted delivery and temporarily unavailable estimate scenarios. Open delivery details. Add the selected product to the example bag. Fashion requires a size before add-to-bag.

Acceptance criteria:

- Fees are explicitly examples, not live quotes. Furniture must not receive generic fashion-delivery wording.
- Unknown cost remains unknown, with a clear next step. No invented delivery date, postcode promise or final total.
- Product, basket, address and delivery-method dependencies remain visible in the wording.
- Changing the treatment keeps the selected size and product context.
- Close returns focus. Size validation identifies and focuses the missing choice.

Components: Fabric information surface, delivery icon, link to conditions, native drawer, configuration description and size selector. Use a concise headline and qualified explanation. Final policy copy requires delivery-owner approval.

Experiment: eligibility requires authoritative product-level fulfilment data. Primary outcome is completed-order sessions divided by all eligible randomised PDP sessions. Guardrails: quote/charge discrepancies, support contacts, cancellation and mixed-bag accuracy. Suggested events: delivery_pdp_eligible, delivery_summary_rendered, delivery_details_opened, add_to_bag, order_completed.

Dependencies and proposed owners: PDP, Delivery Policy, Checkout Engineering and Analytics. Correct inconsistent facts in all arms before testing placement. Confirm actual fees, eligibility, mixed fulfilment and unavailable-quote behaviour. Product dimensions do not guarantee delivery access.

Public journey reference: https://www.next.co.uk/shoppingbag . This is a journey reference, not a snapshot of the current mobile control.

## Test 14: Checkout prominence in the bag

Prototype: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/p/test-14-checkout-prominence/

Problem and audience: Customers with non-empty bags need a clear path to checkout without losing editing or cost information. Objective and hypothesis: reduced optional-content prominence will improve completed purchases. Customer benefit: easier continuation. Business benefit: increased bag-to-order conversion, subject to revenue and contribution checks.

Control: optional recommendation content expanded before the cost summary on mobile. Variant: cost summary and checkout before a collapsed optional-additions section. The candidate, price, item count and selection logic stay the same.

Try: fashion, furniture, mixed delivery-group and empty-bag states. Change size or quantity; remove then undo; save for later and restore; expand optional additions and add the example item; continue into Test 18 with the same example bag.

Acceptance criteria:

- Quantities and prices recalculate immediately. Selected sizes and contents survive treatment switching and checkout navigation.
- Save, remove, undo and restore preserve item identity and quantities. Duplicate variants merge rather than become contradictory lines.
- Empty bag offers browsing and a review-only example reset. It cannot start checkout.
- Mixed delivery groups retain an unknown delivery charge. The items total is not mislabelled as a final delivered total.
- Optional content cannot hide edit/remove or cost explanations. The collapsed section is keyboard operable and accurately reports its expanded state.
- Furniture-only, fashion-only and mixed example charges remain internally consistent.

Components: Fabric buttons and native disclosure, item lines, quantity/size controls, totals, save area and undo status. No floating action should obscure content, keyboard or consent controls. The prototype uses in-flow controls.

Experiment: randomise eligible non-empty bag sessions before layout exposure. Primary outcome is completed-order sessions divided by all eligible randomised non-empty bag sessions. Guardrails: revenue and contribution per eligible session, recommendation attachment, editing success, errors and speed. Suggested events: bag_eligible, bag_layout_rendered, recommendations_expanded, checkout_started, order_completed.

Dependencies and proposed owners: Bag Design and Engineering, Delivery, Trade and Analytics. Validate the real mobile layout first. Hold recommendation strategy and eligibility stable to isolate layout.

## Test 18: Clearer account-entry next steps

Prototype: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/p/test-18-account-entry/

Problem and audience: Customers arriving at a supported UK checkout-entry route need to know which existing action to take. Objective: reduce inactivity at that step. Customer benefit: clearer expectations. Business hypothesis: improved account-step completion and downstream ordering.

Control: illustrative Existing customers / New customers headings and Sign in / Register now actions. Variant: Already shop with Next? / New to Next?, next-step explanations and Sign in to continue / Continue to registration labels. Both arms expose the same sign-in, registration and password recovery routes.

Try: successful example sign-in, rejected credentials and service unavailable scenarios. Show/hide the example password. Use password recovery and return to sign-in. Follow registration through its example continuation. Check that the bag stays intact.

Acceptance criteria:

- Labels accurately describe the supported route. No guest, OTP, passkey or email-recognition capability is implied.
- Existing customers are not forced to register. Password recovery is available in both treatments.
- Errors preserve the bag and provide a clear action. The heading or error receives focus after a route change.
- All details are read-only fixtures. There is no real authentication, password submission, account creation, reset email, order or payment.
- Account continuation ends at a clearly labelled delivery-options handoff. Registration continuation is simplified and does not represent the full production form.

Components and content: Fabric heading and body styles, input labels, read-only example inputs, primary/outlined actions, recovery link and error surface. Keep authentication policy, route eligibility and security identical across an eventual live experiment.

Experiment: assign customers at the verified checkout-entry route before copy exposure. Primary outcome is sessions completing the required account step divided by all eligible randomised checkout-entry sessions. Guardrails: completed orders, authentication failures, password reset, accidental registration, account enumeration and accessibility. Suggested events: checkout_entry_eligible, orientation_rendered, signin_started, registration_started, account_step_complete, order_completed.

Dependencies and proposed owners: Checkout, Identity, Content, Accessibility and Analytics. Confirm the UK route per category and channel. International email-first behaviour must not be assumed for UK furniture checkout.

## Shared handover and release checks

- Design: validate the actual baseline, preserve Next Fabric tokens/fonts/icons and review small screens, text zoom, drawer focus, keyboard operation, errors and recovery.
- Product and Engineering: connect approved services through the product adapter, define loading and unknown states, and preserve context across routes. Keep secrets out of client code.
- Data: agree eligibility, stable assignment, primary metric, attribution window, baseline, practical effect threshold, power and stopping rules. Check sample ratio, errors and event parity. Do not select a winner on click-through alone.
- Trade and Content: approve exact prices, charges, conditions and candidate set. Confirm no material commercial or fulfilment change differs between arms.
- Market scope: UK mobile web only for the proposed experiments. App, international, RTL and translated copy require separate validation.
- Publication: these pages are public design studies. Homepage-card visibility is controlled by the existing GitHub admin; hidden cards still have public share URLs.

## Product provenance

W02532 and W10760: public Next product-aggregator responses checked 22 December 2026, GB / GBP. Image name for W10760 was taken from the returned media record. Regular and Tall size labels are source data, not fit recommendations. The snapshot is not live inventory.

G15391: Stamford 3 Seater Sofa, Chunky Weave Mid Natural, Brushed Brass feet, public sofa configurator snapshot captured 22 December 2026. Refer to `optimisation-products.json` for the exact public source and image URLs.

F69976: public Next page snapshot captured 22 December 2026, used as an illustrative optional addition. Medium is an example size selection; availability is simulated.

Current product links:

- https://www.next.co.uk/style/su952314/w02532
- https://www.next.co.uk/style/su952314/w10760
- https://www.next.co.uk/style/su663129/f69976
- https://www.next.co.uk/homeware/sofas-chairs/stamford/size-3-seater-sofa-fabric-chunky-weave-mid-natural-feet-large-square-angle-brushed-brass
