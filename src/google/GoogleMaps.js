import GroupedCallbacks from '../core/GroupedCallbacks';
(g=>{var h,a,k,p="The Google Maps JavaScript API",c="google",l="importLibrary",q="__ib__",m=document,b=window;b=b[c]||(b[c]={});var d=b.maps||(b.maps={}),r=new Set,e=new URLSearchParams,u=()=>h||(h=new Promise(async(f,n)=>{await (a=m.createElement("script"));e.set("libraries",[...r]+"");for(k in g)e.set(k.replace(/[A-Z]/g,t=>"_"+t[0].toLowerCase()),g[k]);e.set("callback",c+".maps."+q);a.src=`https://maps.${c}apis.com/maps/api/js?`+e;d[q]=f;a.onerror=()=>h=n(Error(p+" could not load."));a.nonce=m.querySelector("script[nonce]")?.nonce||"";m.head.append(a)}));d[l]?console.warn(p+" only loads once. Ignoring:",g):d[l]=(f,...n)=>r.add(f)&&u().then(()=>d[l](f,...n))})
        ({key: "AIzaSyAe8zyjEs-GfthjCDlslGudZiOpBebLVOM", v: "weekly"});
  
export default class GoogleMaps{
    static get() {
		if(GoogleMaps._loaded){
			return Promise.resolve();
		}
		return new Promise((resolve, reject)=>{
			if(GoogleMaps._groupedCallback){
				GoogleMaps._groupedCallback.then(resolve).catch(reject);
			}
			GoogleMaps._groupedCallback = new GroupedCallbacks();
			GoogleMaps._groupedCallback.then(resolve);
			GoogleMaps._load()
			.then(GoogleMaps._groupedCallback.doThen)
			.catch(GoogleMaps._groupedCallback.doCatch);
		});
    }
	static _load(){
		return new Promise((resolve, reject)=>{
			try{
				const url = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyA8YK1QPEwKxSWLT1Mjh45xz_3R4Crxo9g&libraries=places';
				var xmlHttp = new XMLHttpRequest();
				xmlHttp.open("GET",url,false); // false for synchronous request
				xmlHttp.send( null );
				const scriptElement = document.createElement('script');
				scriptElement.type='text/javascript';
				scriptElement.innerHTML = xmlHttp.responseText;
				document.body.appendChild(scriptElement);
				GoogleMaps._loaded = true;
				resolve();
			}
			catch(err){
				console.error(err);
				reject(err);
			}
		});
	}
	/*
	static _load(){
		return new Promise((resolve, reject)=>{
			try{
				const maps = window.google.maps;
				const importLibrary = maps.importLibrary;
				importLibrary("maps")
				.then(()=>importLibrary("places"))
				.then(()=>importLibrary("marker"))
				.then(()=>{
					console.log('DID IMPORT');
					GoogleMaps._loaded = true;
					resolve();
				}).catch(console.error);

			}
			catch(err){
				console.error(err);
				reject(err);
			}
		});
	}*/
}