import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
let instance;
export default class MentionViewModel{
	constructor({ userIdMentioning, callbackClicked }){
		if(!userIdMentioning)
			throw new Error('userIdMentioning');
		this.dispose = this.dispose.bind(this);
		this._userIdMentioning = userIdMentioning;
		const userProfileSummary = (this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userIdMentioning));
		this.clicked = ({position})=>callbackClicked({userProfileSummary, position});
	}
	get userIdMentioning(){
		return this._userIdMentioning;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}