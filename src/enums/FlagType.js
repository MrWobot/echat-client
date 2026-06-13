const FlagType = {
	Other:1,
	Spam:2,
	ThreateningRealWorld:3,
	Phishing:4,
	MisinformationConspiracyTheories:5,
	Nudes:6,
	Stalking:7,
	IllegalContent:8,
	SaleIllegalRestricted:9,
	IncitingHate:10,
	GlorifyingViolence:11,
	Grooming:13,
	UnderageContent:14,
	SuicideSelfHarm:15,
	BypassingBanBlock:16,
	Doxxing:17,
	OffensiveVulgarLanguage:18,
	VerbalAbuse:19,
	MinorInAdultSpace:20,
	Harassment:21
	
};
FlagType.getText = (value)=>{
	switch(value){
		case FlagType.SuicideSelfHarm:
			return 'Suicide or self-harm';
		case FlagType.BypassingBanBlock:
			return 'Using an alternative account to bypass a ban or block';
		case FlagType.OffensiveVulgarLanguage:
			return 'Using offensive or vulgar language';
		case FlagType.VerbalAbuse:
			return 'Verbally abusing me or someone else'	;
		case FlagType.ThreateningRealWorld:
			return 'Making threats of violence or harm in real life';
		case FlagType.Spam:
			return 'Spam';
		case FlagType.UnderageContent:
			return 'Posting or linking sexual content depicting underage persons';
		case FlagType.Grooming:
			return 'Grooming';
		case FlagType.MinorInAdultSpace:
			return 'Minor in an adult space';
		case FlagType.GlorifyingViolence:
			return 'Glorifying or celebrating acts of violence';
		case FlagType.IncitingHate:
			return 'Inciting hate based on identity or vulnerability';
		case FlagType.IllegalContent:
			return 'Posting illegal content';
		case FlagType.SaleIllegalRestricted:
			return 'The sale of illegal or restricted items';
		case FlagType.Nudes:
			return 'Threatening to or sharing my nudes';
		case FlagType.Stalking:
			return 'Stalking';
		case FlagType.MisinformationConspiracyTheories:
			return 'Disseminating misinformation or conspiracy theories';
		case FlagType.Phishing:
			return 'Phishing';
		case FlagType.Doxxing:
			return 'Doxxing or esposing private information';
		case FlagType.Other:
			return 'Other';
		default:
			throw new Error(`Not implemented for ${value}`);
	}
};
export default FlagType;