import MarkerType from '../../enums/MarkerType';
import LiveMapMarkerViewModel from './LiveMapMarkerViewModel';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
export default class LiveMapUserMarkerViewModel extends LiveMapMarkerViewModel{
	constructor({map, id, lat, lng}){
		super({map, latLng:{lat, lng},
			type: MarkerType.User});
		this._id = id;
		this.update = this.update.bind(this);
		this._userProfileSummary = UserProfileSummarysManager.
			instance.getUserProfileSummaryViewModel(id);
		if(!this._userProfileSummary.loaded)
		{
			this._userProfileSummary.whenLoaded()
			.then(()=>{
				this.dispatchEvent({type:'picture', mainPicture:this._userProfileSummary.mainPicture});
			})
			.catch(console.error);
		}
	}
	get hovering(){
		return this._hovering;
	}
	get mainPicture(){
		return this._userProfileSummary?.mainPicture;
	}
	set latestEvent(value){
		this._latestEvent = value;
	}
	set hovering(value){
		if(this._hovering === value)return;
		this._hovering = value;
		this.dispatchEvent({
			type:'hoveringChanged', 
			hovering:value, 
			e:this._latestEvent?.originalEvent, 
			sender:this
		});
	}
	get id(){
		return this._id;
	}
	get latLng(){
		return this._latLng;
	}
	update({lat, lng}){
		super.update({latLng:{lat, lng}});
	}
}