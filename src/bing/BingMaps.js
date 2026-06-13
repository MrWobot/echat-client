export default class BingMaps{
	static loaded(){
		BingMaps._loaded = true;
		BingMaps._loadedCallbacks.forEach(r=>r());
	}
	static load(key){
		return new Promise((resolve, reject)=>{
			if(BingMaps._loaded)
				return resolve();
			if(!BingMaps._loadedCallbacks)
				BingMaps._loadedCallbacks=[];
			BingMaps._loadedCallbacks.push(resolve);
			if(this._loading){
				return;
			}
			this._loading = true;
			try{
				const scriptElement = document.createElement('script');
				scriptElement.type='text/javascript';
				scriptElement.src = `https://www.bing.com/api/maps/mapcontrol?key=${key}&callback=bingMapsLoaded`;
				document.body.appendChild(scriptElement);
			}
			catch(err){
				console.error(err);
				reject(err);
			}
		});
	}
}
window.bingMapsLoaded = BingMaps.loaded;