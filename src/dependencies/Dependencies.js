export default class Dependencies{
	static initialize(siteSpecificDependencies){
		Dependencies._instance = siteSpecificDependencies;
	}
	static get instance(){
		return Dependencies._instance;
	}
}