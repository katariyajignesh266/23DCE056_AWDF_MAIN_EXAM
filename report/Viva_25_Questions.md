# MediSlot Viva - 25 Short Questions and Answers

Use the English answer first; the Gujarati answer is a short viva-ready equivalent. Code references below point to this project.

1. **What is a React component?**
   - EN: A component is a reusable function that returns UI. MediSlot pages and `AppointmentCard` are components.
   - GU: Component એટલે UI બતાવતું ફરી વાપરી શકાય એવું function. MediSlot માં પેજ અને `AppointmentCard` components છે.

2. **What are props?**
   - EN: Props pass data or callbacks from a parent. `AppointmentCard` receives appointment details and action callbacks.
   - GU: Props parent પાસેથી child સુધી data કે callback પહોંચાડે છે. `AppointmentCard` appointment details અને action callbacks લે છે.

3. **What does `useState` do?**
   - EN: It keeps local UI state and re-renders when that state changes, for example form inputs and loading status.
   - GU: `useState` component ની local state રાખે છે. State બદલાય ત્યારે UI ફરી render થાય છે, જેમ કે form કે loading સ્થિતિ.

4. **Why use Context API?**
   - EN: `AuthContext` shares the signed-in user and token across pages without passing them through every component.
   - GU: `AuthContext` signed-in user અને token બધાં પેજ સાથે વહેંચે છે; દરેક component માંથી props પસાર કરવાની જરૂર રહેતી નથી.

5. **How does MediSlot protect routes?**
   - EN: `ProtectedRoute` checks authentication and the required role, then renders the page or redirects to sign-in/the correct portal.
   - GU: `ProtectedRoute` login અને જરૂરી role તપાસે છે; પછી પેજ બતાવે છે અથવા sign-in/યોગ્ય portal પર મોકલે છે.

6. **How does the booking fee update?**
   - EN: The controlled form stores the selected doctor and visit type. The UI derives the fee during render; the server recalculates it before saving.
   - GU: Controlled form માં doctor અને visit type રહે છે. UI render વખતે fee ગણે છે અને save કરતાં પહેલાં server ફરીથી fee ગણે છે.

7. **What do `React.lazy` and `Suspense` do here?**
   - EN: `App.jsx` loads `DoctorPanel` as a separate JavaScript chunk when its route opens; `Suspense` displays its loading fallback.
   - GU: `App.jsx` માં doctor route ખૂલે ત્યારે જ `DoctorPanel` નો અલગ JavaScript chunk લોડ થાય છે. `Suspense` loading દરમિયાન fallback બતાવે છે.

8. **What makes this a REST API?**
   - EN: It exposes doctor and appointment resources through HTTP methods and status codes. MediSlot reaches Richardson Level 2; it does not advertise hypermedia controls.
   - GU: HTTP methods અને status codes વડે doctor તથા appointment resources મળે છે. MediSlot Richardson Level 2 પર છે; hypermedia controls નથી.

9. **Why is there a request-logger middleware?**
   - EN: It records method, path, final response status and elapsed milliseconds using the response `finish` event.
   - GU: તે `finish` event વડે method, path, અંતિમ status code અને લાગેલો સમય log કરે છે.

10. **What does the JWT guard verify?**
    - EN: `authGuard` verifies the Bearer token signature and expiry, then attaches its user ID and role to `req.user`.
    - GU: `authGuard` Bearer token ની signature અને expiry તપાસે છે, પછી user ID અને role ને `req.user` માં મૂકે છે.

11. **What is role authorization?**
    - EN: `authorize` checks the role after authentication. Patients book visits; doctors update availability and appointment status.
    - GU: Login પછી `authorize` role તપાસે છે. Patient visit book કરે છે; doctor availability અને appointment status બદલે છે.

12. **Why use bcrypt and force registration to patient?**
    - EN: bcrypt stores a password hash, not the password. Public registration ignores any requested role and creates only patients; seeded doctor access is separate.
    - GU: bcrypt password ના બદલે hash રાખે છે. Public registration મોકલેલો role અવગણીને માત્ર patient બનાવે છે; doctor account અલગથી seed થાય છે.

13. **What does booking validation check?**
    - EN: Before the database is called, it checks a valid doctor ObjectId, a real non-past UTC date, one of eight slots and an allowed visit type.
    - GU: Database call પહેલાં doctor ObjectId, સાચી અને ભૂતકાળમાં ન હોય એવી UTC તારીખ, આઠમાંથી slot અને માન્ય visit type તપાસાય છે.

14. **How do Mongoose references work?**
    - EN: An appointment stores patient and doctor ObjectIds. `ref` and `populate` let a patient list include doctor display details.
    - GU: Appointment માં patient અને doctor ના ObjectIds રહે છે. `ref` અને `populate` દ્વારા યાદીમાં doctor ની વિગતો મળે છે.

15. **Why add database indexes?**
    - EN: The appointment compound index uniquely identifies an occupied doctor/date/slot. The patient/date index supports the sorted appointment list.
    - GU: Appointment નો compound index doctor/date/slot ને અનન્ય બનાવે છે. Patient/date index appointment list ગોઠવવામાં મદદ કરે છે.

16. **How is double booking prevented across requests?**
    - EN: A unique partial MongoDB index permits one active booking per slot and excludes cancelled records. Duplicate-key conflicts become HTTP `409`.
    - GU: MongoDB નો unique partial index slot દીઠ એક active booking જ સ્વીકારે છે અને cancelled record છોડે છે. Duplicate થાય તો HTTP `409` મળે છે.

17. **Why does the server calculate the fee?**
    - EN: Client input cannot set the price. The server loads the doctor fee and calculates video visits as 80% rounded to the nearest rupee.
    - GU: Client મોકલે તે fee માન્ય નથી. Server doctor ની fee પરથી video visit માટે 80% ને નજીકના રૂપિયા સુધી ગણે છે.

18. **Which HTTP codes are important here?**
    - EN: `200` success, `201` created, `400` invalid input, `401` unauthenticated, `403` forbidden, `404` missing, `409` conflict and `500` unexpected server error.
    - GU: `200` સફળતા, `201` બનાવ્યું, `400` ખોટું input, `401` login જરૂરી, `403` મનાઈ, `404` મળ્યું નહીં, `409` ટકરાવ અને `500` server error.

19. **How are API errors returned safely?**
    - EN: Validation, not-found and global handlers return structured JSON. The response omits stack traces and internal details.
    - GU: Validation, not-found અને global handler JSON આપે છે. Response માં stack trace કે આંતરિક વિગતો આવતી નથી.

20. **What is the appointment status flow?**
    - EN: A doctor moves one step at a time: `booked → checked-in → in-consultation → completed`. Patients may cancel only a `booked` appointment.
    - GU: Doctor એક સમયે એક પગલું આગળ વધે છે: `booked → checked-in → in-consultation → completed`. Patient માત્ર `booked` appointment cancel કરી શકે છે.

21. **How does doctor caching work?**
    - EN: `node-cache` stores all doctors under `doctors:all` for 60 seconds. Responses mark `X-Cache: MISS` or `X-Cache: HIT`.
    - GU: `node-cache` doctors ને `doctors:all` key હેઠળ 60 સેકન્ડ રાખે છે. Response માં `X-Cache: MISS` અથવા `HIT` આવે છે.

22. **When is the doctor-list cache cleared?**
    - EN: After a doctor availability update, the API clears the doctor-list cache so the next request reads fresh data.
    - GU: Doctor ની availability બદલાય ત્યારે API doctor-list cache ખાલી કરે છે; પછીની request તાજો data વાંચે છે.

23. **What is Node.js `EventEmitter` used for?**
    - EN: After a successful save, the appointment route emits `appointment-booked`; the separately registered listener handles the reminder.
    - GU: Appointment save થયા પછી route `appointment-booked` event મોકલે છે; અલગ listener reminder સંભાળે છે.

24. **Why does reminder work not delay booking?**
    - EN: The listener waits asynchronously for two seconds. The API responds `201` after saving, without awaiting that reminder.
    - GU: Listener બે સેકન્ડ માટે asynchronous રાહ જુએ છે. Reminder પૂરો થવાની રાહ જોયા વિના save પછી API `201` આપે છે.

25. **How would three API instances scale safely?**
    - EN: Keep the API stateless with shared JWT configuration, use shared Redis cache plus coordinated invalidation, a durable reminder queue, and the MongoDB unique slot index across instances.
    - GU: Shared JWT configuration સાથે API stateless રાખો; shared Redis cache અને invalidation, durable reminder queue તથા MongoDB unique slot index ત્રણેય instances વચ્ચે વાપરો.
